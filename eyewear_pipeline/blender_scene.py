"""Blender-only mesh, GLB and preview stage. Does not read untrusted CAD."""
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

recipe, folder = map(Path, sys.argv[sys.argv.index("--") + 1:])
data = json.loads(recipe.read_text())
product = data["product"]
dimensions = product["dimensions_mm"]

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"


def material(name, hex_colour, opacity, roughness):
    def linear(x):
        return x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4

    rgb = [linear(int(hex_colour[i:i+2], 16) / 255) for i in (1, 3, 5)]
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    bsdf = result.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1)
    bsdf.inputs["Alpha"].default_value = opacity
    bsdf.inputs["Roughness"].default_value = roughness
    result.diffuse_color = (*rgb, opacity)
    if opacity < 1:
        result.surface_render_method = "BLENDED"
    return result


acetate = material("Acetate", product["frame_colour"], 1, .24)
lens = material("Lens", product["lens_colour"], product["lens_opacity"], .12)


def mesh(name, vertices, faces, finish):
    import bmesh

    shape = bpy.data.meshes.new(name)
    shape.from_pydata([tuple(component / 1000 for component in point) for point in vertices], [], faces)
    bm = bmesh.new()
    bm.from_mesh(shape)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(shape)
    bm.free()
    shape.update()
    obj = bpy.data.objects.new(name, shape)
    scene.collection.objects.link(obj)
    obj.data.materials.append(finish)
    return obj


def make_rim(name, inner, outer):
    n = len(inner)
    vertices = [(x, depth, y) for depth in (-2.4, 2.4) for poly in (inner, outer) for x, y in poly]
    faces = []
    for i in range(n):
        j = (i + 1) % n
        faces.extend([(i, j, n+j, n+i), (2*n+i, 3*n+i, 3*n+j, 2*n+j),
                      (i, 2*n+i, 2*n+j, j), (n+i, n+j, 3*n+j, 3*n+i)])
    return mesh(name, vertices, faces, acetate)


def make_lens(name, poly):
    n = len(poly)
    polygon = [Vector((x, y, 0)) for x, y in poly]
    triangles = tessellate_polygon([polygon])
    vertices = [(x, depth, y) for depth in (-.9, .9) for x, y in poly]
    faces = [tuple(tri) for tri in triangles] + [tuple(i+n for i in tri) for tri in triangles]
    faces.extend((i, (i+1) % n, (i+1) % n+n, i+n) for i in range(n))
    return mesh(name, vertices, faces, lens)


def tube(name, locations, radius):
    points = list(map(Vector, locations))
    sides = 10
    vertices = []
    for i, point in enumerate(points):
        tangent = (points[min(i+1, len(points)-1)] - points[max(i-1, 0)]).normalized()
        u = tangent.cross(Vector((0, 0, 1))).normalized()
        v = tangent.cross(u)
        vertices.extend(point + radius * (u * math.cos(t) + v * math.sin(t))
                        for t in (2*math.pi*j/sides for j in range(sides)))
    faces = [tuple(reversed(range(sides))), tuple(range(len(vertices)-sides, len(vertices)))]
    for row in range(len(points)-1):
        for i in range(sides):
            j = (i+1) % sides
            a = row*sides
            faces.append((a+i, a+j, a+sides+j, a+sides+i))
    result = mesh(name, vertices, faces, acetate)
    result["centerline_length_mm"] = sum((b-a).length for a, b in zip(points, points[1:]))
    return result


frame_width = dimensions["frame_width"]
lens_width = dimensions["lens_width"]
bridge_width = dimensions["bridge_width"]
outer_margin = (frame_width - 2*lens_width - bridge_width) / 2
rims, lenses = [], []
for i, label in enumerate(("L", "R")):
    poly = data["contours"][i]
    low, high = min(x for x, _ in poly), max(x for x, _ in poly)
    centre = (min(y for _, y in poly) + max(y for _, y in poly))/2
    top_margin_factor = 1 + 5/dimensions["lens_height"]
    nose_margin = min(1.8, bridge_width / 4)
    left, right = (outer_margin, nose_margin) if i == 0 else (nose_margin, outer_margin)
    outer = [(low-left + (x-low)/lens_width*(lens_width+left+right),
              centre + (y-centre)*top_margin_factor) for x, y in poly]
    rims.append(make_rim(f"Frame_{label}", poly, outer))
    lenses.append(make_lens(f"Lens_{label}", poly))

def bridge_join(poly, left):
    # Intersect the marked bridge height with each opening on its nose side.
    crosses = [x1 - y1*(x2-x1)/(y2-y1)
               for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1])
               if (y1 <= 0 < y2) or (y2 <= 0 < y1)]
    if not crosses:
        raise ValueError("Bridge marker must sit within the height range of both openings")
    return max(crosses) + .65 if left else min(crosses) - .65


left_join, right_join = (bridge_join(poly, i == 0) for i, poly in enumerate(data["contours"]))
tube("Frame_Bridge", [(left_join, 0, 0), (0, -.35, 0), (right_join, 0, 0)], 1.6)
temples = []
for i, (sign, label) in enumerate(((-1, "L"), (1, "R"))):
    x_hinge = frame_width/2 - 2.0
    temple = tube(f"Temple_{label}", [(sign*(x_hinge + x), depth+1.5, height+data["hinge_y"][i])
                                       for x, depth, height in data["temple"]], 1.5)
    temples.append(temple)


def extrema(objects, axis):
    coords = [v.co[axis] * 1000 for obj in objects for v in obj.data.vertices]
    return min(coords), max(coords)


def span(objects, axis):
    lo, hi = extrema(objects, axis)
    return hi - lo


# Export before lights/camera, using Blender's standard Z-up → glTF Y-up mapping.
bpy.ops.export_scene.gltf(filepath=str(folder / "model.glb"), export_format="GLB",
                          export_yup=True, export_extras=True)
metrics = {"frame_width": span(rims, 0), "lens_width": span(lenses[:1], 0),
           "lens_height": span(lenses[:1], 2),
           "bridge_width": extrema(lenses[1:], 0)[0] - extrema(lenses[:1], 0)[1],
           "temple_length": temples[0]["centerline_length_mm"], "blender": bpy.app.version_string}
(folder / "geometry-metrics.json").write_text(json.dumps(metrics))

scene.render.engine = "CYCLES"
scene.cycles.samples = 8
scene.render.resolution_x = 560
scene.render.resolution_y = 420
scene.render.resolution_percentage = 100
scene.world.use_nodes = True
scene.world.node_tree.nodes.get("Background").inputs[0].default_value = (.55, .55, .55, 1)
scene.world.node_tree.nodes.get("Background").inputs[1].default_value = .65
focus = Vector((0, .031, -.002))
for position, power in [((.11, -.17, .15), 3), ((-.13, .02, .12), 2)]:
    light = bpy.data.lights.new("Softbox", "AREA")
    light.energy = power
    light.shape = "DISK"
    light.size = .16
    obj = bpy.data.objects.new("Softbox", light)
    scene.collection.objects.link(obj)
    obj.location = position
    obj.rotation_euler = (focus - obj.location).to_track_quat("-Z", "Y").to_euler()
camera = bpy.data.cameras.new("Review camera")
camera.type = "ORTHO"
camera.ortho_scale = .235
obj = bpy.data.objects.new("Review camera", camera)
scene.collection.objects.link(obj)
scene.camera = obj
for view, position in [("front", (0, -.50, 0)), ("side", (.50, 0, 0)), ("angled", (.31, -.44, .20))]:
    obj.location = focus + Vector(position)
    obj.rotation_euler = (focus - obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = str(folder / f"{view}.png")
    bpy.ops.render.render(write_still=True)
