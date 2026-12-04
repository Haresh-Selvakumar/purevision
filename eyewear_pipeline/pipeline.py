"""Generate reviewed full-rim acetate assets from calibrated photography."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess

os.environ.setdefault("OPENCV_IO_MAX_IMAGE_PIXELS", "25000000")

import cv2
import numpy as np

VIEWS = ("front", "side", "top", "angled")
DIMENSIONS = ("frame_width", "lens_width", "lens_height", "bridge_width", "temple_length")
OUTPUTS = ("model.glb", "alignment.json", "report.json", "manifest.json",
           "front.png", "side.png", "angled.png")
CONVENTION = {"right": "+X", "up": "+Y", "front": "+Z", "temples": "-Z"}
IMPLEMENTATION = "calibrated-contours-v1"


def dump(path, value):
    path.write_text(json.dumps(value, indent=2, sort_keys=True) + "\n", encoding="utf-8")


def validate(product):
    if not isinstance(product, dict):
        raise ValueError("Product must be an object")
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,48}", product.get("sku", "")):
        raise ValueError("Invalid SKU")
    if not isinstance(product.get("name"), str) or not 1 <= len(product["name"].strip()) <= 150:
        raise ValueError("Product name is required")
    if product.get("material") != "acetate":
        raise ValueError("This generator supports full-rim acetate")
    measures = product.get("dimensions_mm", {})
    for name in DIMENSIONS:
        if type(measures.get(name)) not in (float, int) or not 0 < measures[name] <= 250:
            raise ValueError(f"Missing or invalid measurement: {name}")
    if measures["frame_width"] <= 2 * measures["lens_width"] + measures["bridge_width"] + 2:
        raise ValueError("Frame width must allow material outside both lens openings")
    for key in ("frame_colour", "lens_colour"):
        if not re.fullmatch(r"#[a-fA-F0-9]{6}", product.get(key, "")):
            raise ValueError(f"Invalid hex colour: {key}")
    opacity = product.get("lens_opacity")
    if type(opacity) not in (int, float) or not 0 <= opacity <= 1:
        raise ValueError("Lens opacity must be between 0 and 1")
    if type(product.get("synthetic")) is not bool:
        raise ValueError("Specify whether inputs are synthetic")


def photo(path):
    if path.stat().st_size > 10 * 1024**2:
        raise ValueError(f"{path.name}: exceeds 10 MiB")
    image = cv2.imread(str(path))
    if image is None or min(image.shape[:2]) < 480 or max(image.shape[:2]) > 5000:
        raise ValueError(f"{path.name}: readable photo with edges between 480 and 5000 px required")
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    if cv2.Laplacian(gray, cv2.CV_64F).var() < 35:
        raise ValueError(f"{path.name}: low sharpness or contrast, retake or review")
    return image


def homography(points, image):
    """Four corners TL, TR, BR, BL of a coplanar 200 × 100 mm reference."""
    polygon = pixels(points, image, 4)
    if len(polygon) != 4 or not cv2.isContourConvex(polygon) or cv2.contourArea(polygon, oriented=True) < 10000:
        raise ValueError("Unsuitable calibration quadrilateral")
    if polygon[0, 0] >= polygon[1, 0] or polygon[0, 1] >= polygon[3, 1]:
        raise ValueError("Mark calibration corners clockwise from top left")
    target = np.float32([[0, 0], [200, 0], [200, 100], [0, 100]])
    return cv2.getPerspectiveTransform(polygon, target)


def pixels(points, image, minimum):
    coords = np.float32(points)
    if (coords.ndim != 2 or coords.shape[1] != 2 or not minimum <= len(coords) <= 256
            or not np.isfinite(coords).all() or (coords < 0).any()
            or (coords[:, 0] >= image.shape[1]).any() or (coords[:, 1] >= image.shape[0]).any()):
        raise ValueError(f"Expected at least {minimum} valid pixel points inside the photo")
    return coords


def rectify(coords, matrix):
    result = cv2.perspectiveTransform(np.float32(coords).reshape(-1, 1, 2), matrix).reshape(-1, 2)
    if not np.isfinite(result).all() or np.abs(result).max() > 500:
        raise ValueError("Points fall outside the usable calibration plane")
    return result


def extract(front):
    gray = cv2.cvtColor(front, cv2.COLOR_BGR2GRAY)
    _, mask = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV | cv2.THRESH_OTSU)
    contours, tree = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    candidates = [] if tree is None else [c for c, row in zip(contours, tree[0])
                                          if row[3] >= 0 and cv2.contourArea(c) > 600]
    largest = sorted(candidates, key=cv2.contourArea, reverse=True)[:2]
    return [cv2.approxPolyDP(c, 1.5, True)[:, 0].tolist()
            for c in sorted(largest, key=lambda c: cv2.boundingRect(c)[0])]


def guide(folder, out):
    front = photo(folder / "front.jpg")
    contours = extract(front)
    for points in contours:
        cv2.polylines(front, [np.int32(points)], True, (20, 225, 20), 3)
        for index, (x, y) in enumerate(points):
            cv2.putText(front, str(index), (x, y), cv2.FONT_HERSHEY_SIMPLEX, .36, (90, 20, 255), 1)
    out.mkdir(parents=True, exist_ok=False)
    cv2.imwrite(str(out / "contours.png"), front)
    dump(out / "suggestions.json", {"contours": contours, "requires_review": True})


def polygon_check(coords):
    if cv2.contourArea(coords) < 100 or len(np.unique(coords, axis=0)) != len(coords):
        raise ValueError("Degenerate lens contour")
    # Nonadjacent edges must never intersect.
    def orient(a, b, c):
        u, v = b - a, c - a
        return float(u[0] * v[1] - u[1] * v[0])

    edges = list(zip(coords, np.roll(coords, -1, axis=0)))
    for i, (a, b) in enumerate(edges):
        for j, (c, d) in enumerate(edges[i + 2:], i + 2):
            if i == 0 and j == len(edges) - 1:
                continue
            if orient(a, b, c) * orient(a, b, d) <= 0 and orient(c, d, a) * orient(c, d, b) <= 0:
                if np.all(np.maximum(np.minimum(a, b), np.minimum(c, d)) <=
                          np.minimum(np.maximum(a, b), np.maximum(c, d))):
                    raise ValueError("Self-intersecting lens contour")


def prepare(folder):
    product = json.loads((folder / "product.json").read_text(encoding="utf-8"))
    validate(product)
    annotations = json.loads((folder / "review.json").read_text(encoding="utf-8"))
    if annotations.get("reviewed") is not True:
        raise ValueError("Review contours, view orientation and reference points before generating")
    photos = {view: photo(folder / f"{view}.jpg") for view in VIEWS}
    plane = {view: homography(annotations["calibration"][view], photos[view]) for view in VIEWS[:3]}
    dimensions = product["dimensions_mm"]
    frame_width, lens_width, lens_height, bridge_width, temple_length = (dimensions[n] for n in DIMENSIONS)
    contours = annotations["contours"]
    if len(contours) != 2:
        raise ValueError("Review must specify left and right lens openings")
    bridge_x, bridge_y = rectify(pixels([annotations["bridge"]], photos["front"], 1), plane["front"])[0]
    results, comparisons = [], {}
    source_boxes = []
    for index, points in enumerate(contours):
        coords = rectify(pixels(points, photos["front"], 6), plane["front"])
        polygon_check(coords)
        low, high = coords.min(axis=0), coords.max(axis=0)
        width, height = high - low
        source_boxes.append((low, high))
        if max(abs(width / lens_width - 1), abs(height / lens_height - 1)) > .20:
            raise ValueError("Lens contour dimensions differ by more than 20%; check view and calibration")
        x_start = -bridge_width / 2 - lens_width if index == 0 else bridge_width / 2
        centre_y = bridge_y - (high[1] + low[1]) / 2
        normalized = (coords - low) / (high - low)
        modeled = np.column_stack((x_start + normalized[:, 0] * lens_width,
                                    centre_y + (.5 - normalized[:, 1]) * lens_height))
        # Compare unscaled calibrated photograph polygon against constrained geometry.
        observed = np.column_stack((coords[:, 0] - bridge_x, bridge_y - coords[:, 1]))
        masks = []
        for poly in (observed, modeled):
            mask = np.zeros((800, 1200), np.uint8)
            cv2.fillPoly(mask, [np.rint(poly * 5 + [600, 400]).astype(np.int32)], 1)
            masks.append(mask)
        comparisons[f"lens_{index}"] = {
            "photo_width_mm": float(width), "photo_height_mm": float(height),
            "constrained_width_mm": lens_width, "constrained_height_mm": lens_height,
            "front_opening_iou": float(np.sum(masks[0] & masks[1]) / max(1, np.sum(masks[0] | masks[1])))}
        if modeled[:, 1].min() >= 0 or modeled[:, 1].max() <= 0:
            raise ValueError("Bridge marker must sit within the height range of both openings")
        results.append(modeled.tolist())
    if not source_boxes[0][1][0] < bridge_x < source_boxes[1][0][0]:
        raise ValueError("Mark the bridge between the image-left and image-right openings")
    side = rectify(pixels(annotations["temple"]["side"], photos["side"], 3), plane["side"])
    top = rectify(pixels(annotations["temple"]["top"], photos["top"], 3), plane["top"])
    if len(side) != len(top) or np.any(np.diff(side[:, 0]) <= 0) or np.any(np.diff(top[:, 0]) <= 0):
        raise ValueError("Mark matching hinge-to-tip stations with depth increasing to the right")
    side -= side[0].copy()
    top -= top[0].copy()
    if np.max(np.abs(side[:, 0] - top[:, 0])) > 15:
        raise ValueError("Side and top stations disagree on depth by more than 15 mm")
    measured_path = np.column_stack((top[:, 1], (side[:, 0] + top[:, 0]) / 2, -side[:, 1]))
    length = float(np.linalg.norm(np.diff(measured_path, axis=0), axis=1).sum())
    if abs(length / temple_length - 1) > .20:
        raise ValueError("Photo-derived temple path differs by more than 20%; check temple measurement convention")
    hinge = annotations["hinge_y"]
    hinge_y = [float(bridge_y - p[1]) for p in rectify(pixels(hinge, photos["front"], 2), plane["front"])]
    if len(hinge_y) != 2 or max(abs(y) for y in hinge_y) > lens_height:
        raise ValueError("Mark two front hinges near the outside rim")
    return product, results, (measured_path * temple_length / length).tolist(), hinge_y, comparisons, length


def generate(folder, out, blender):
    product, contours, temple, hinge_y, comparisons, length = prepare(folder)
    out.mkdir(parents=True, exist_ok=False)
    issues = [
        "Rim outer profile, thickness and depth estimated from the corrected openings and total frame width.",
        "Bridge depth and section estimated. Lens curvature and optical power are not modeled.",
        "Temple cross-section, hinge hardware and opposite side are estimated. Temples are fixed open.",
        "Angled image and optional CAD are review references only. Side/top silhouette requires visual review.",
        "Asset proportions are for visual try-on only. Physical fit, prescription and wearer PD are unverified."
    ]
    alignment = {"sku": product["sku"], "units": "m", "dimensions_mm": product["dimensions_mm"],
                 "bridge_anchor": [0, 0, 0], "axes": CONVENTION, "orientation": "front-positive-z",
                 "synthetic": product["synthetic"]}
    geom = {"product": product, "contours": contours, "temple": temple, "hinge_y": hinge_y}
    recipe = out / "geometry.json"
    dump(recipe, geom)
    worker = Path(__file__).with_name("blender_scene.py")
    subprocess.run([blender, "--background", "--factory-startup", "--disable-autoexec",
                    "--python-exit-code", "1", "--python", str(worker), "--", str(recipe), str(out)],
                   check=True, timeout=300)
    recipe.unlink()
    metrics_path = out / "geometry-metrics.json"
    metrics = json.loads(metrics_path.read_text())
    metrics_path.unlink()
    differences = {key: round(metrics[key] - value, 5) for key, value in product["dimensions_mm"].items()}
    if max(map(abs, differences.values())) > .05:
        raise ValueError("Generated geometry deviates from physical measurements")
    dump(out / "alignment.json", alignment)
    blender_version = metrics.pop("blender")
    dump(out / "report.json", {"dimensions_mm": metrics, "delta_mm": differences,
                              "silhouette": comparisons, "reference_temple_path_mm": length,
                              "unresolved": issues, "requires_review": True})
    sources = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(folder.iterdir()) if p.is_file()}
    dump(out / "manifest.json", {"sku": product["sku"], "synthetic": product["synthetic"],
                                "inputs_sha256": sources, "generator": IMPLEMENTATION,
                                "edited_by": product.get("edited_by"),
                                "generator_sha256": {script.name: hashlib.sha256(script.read_bytes()).hexdigest()
                                                     for script in (Path(__file__), worker)},
                                "settings": {"opencv": cv2.__version__, "blender": blender_version,
                                             "calibration_rectangle_mm": [200, 100], "mesh_units": "m"},
                                "provenance": {"measured": list(DIMENSIONS), "manually_reviewed": list(VIEWS[:3]),
                                               "inferred": issues}, "approval_status": "draft",
                                "outputs_sha256": {name: hashlib.sha256((out / name).read_bytes()).hexdigest()
                                                   for name in OUTPUTS if name != "manifest.json"}})


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["guide", "generate"])
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--blender", default=os.environ.get("DAYNERA_BLENDER", "blender"))
    args = parser.parse_args()
    if args.command == "guide":
        guide(args.input.resolve(), args.output.resolve())
    else:
        generate(args.input.resolve(), args.output.resolve(), args.blender)
