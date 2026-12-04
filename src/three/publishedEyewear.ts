import * as THREE from 'three';
import { LENS_TINTS } from '../data/catalog';
import type { EyewearFrame, FrameColorway, LensTintId } from '../types/eyewear';
import type { GlassesRig } from './glassesBuilder';

// Match the nominal studio bust width. The exported model remains in metres.
const MODEL_UNITS_PER_METRE = 15;
const REQUIRED_PARTS = ['Frame_L', 'Frame_R', 'Frame_Bridge', 'Lens_L', 'Lens_R', 'Temple_L', 'Temple_R'];

function disposeModel(scene: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();
  scene.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    geometries.add(part.geometry);
    for (const material of [part.material].flat()) materials.add(material);
  });
  geometries.forEach((geometry) => geometry.dispose());
  const textures = new Set<THREE.Texture>();
  materials.forEach((material) => {
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) textures.add(value);
    }
    material.dispose();
  });
  textures.forEach((texture) => texture.dispose());
}

export async function loadPublishedEyewear(
  frame: EyewearFrame, signal: AbortSignal
): Promise<{ rig: GlassesRig; synthetic: boolean } | null> {
  const prefix = '/api/eyewear/' + encodeURIComponent(frame.sku) + '/';
  const response = await fetch(prefix + 'alignment.json', { signal });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return null;
  const meta = await response.json();
  if (meta?.approval_status !== 'approved' || meta.sku !== frame.sku || meta.units !== 'm'
      || meta.orientation !== 'front-positive-z' || meta.axes?.right !== '+X' || meta.axes?.up !== '+Y'
      || meta.axes?.front !== '+Z' || meta.axes?.temples !== '-Z'
      || !Array.isArray(meta.bridge_anchor) || meta.bridge_anchor.length !== 3
      || !meta.bridge_anchor.every((value: unknown) => typeof value === 'number' && Number.isFinite(value) && Math.abs(value) < 1)
      || typeof meta.model_url !== 'string' || !meta.model_url.startsWith(prefix)
      || !/^[0-9a-f-]{36}\/model\.glb$/.test(meta.model_url.slice(prefix.length))) return null;

  const file = await fetch(meta.model_url, { signal });
  if (!file.ok || !file.headers.get('content-type')?.includes('model/gltf-binary')) return null;
  const bytes = await file.arrayBuffer();
  if (bytes.byteLength > 10 * 1024 ** 2) return null;
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { scene } = await new GLTFLoader().parseAsync(bytes, '');
  if (signal.aborted || !REQUIRED_PARTS.every((name) => scene.getObjectByName(name) instanceof THREE.Mesh)) {
    disposeModel(scene);
    return null;
  }

  const group = new THREE.Group();
  const model = new THREE.Group();
  group.add(model);
  model.scale.setScalar(MODEL_UNITS_PER_METRE);
  model.position.fromArray(meta.bridge_anchor).multiplyScalar(-MODEL_UNITS_PER_METRE);
  group.position.z = .25;
  model.add(scene);
  group.updateMatrixWorld(true);

  // Fixed-open meshes use an approximate, display-only hinge pivot at the front of each temple.
  function pivot(name: string) {
    const part = scene.getObjectByName(name)!;
    const bounds = new THREE.Box3().setFromObject(part);
    const joint = new THREE.Group();
    const world = bounds.getCenter(new THREE.Vector3());
    world.z = bounds.max.z;
    joint.position.copy(model.worldToLocal(world));
    model.add(joint);
    joint.attach(part);
    return joint;
  }

  const leftTemplePivot = pivot('Temple_L');
  const rightTemplePivot = pivot('Temple_R');
  const appearance = new Map<THREE.Mesh, { material: THREE.MeshStandardMaterial; colour: THREE.Color; opacity: number }>();
  const sourceMaterials = new Set<THREE.Material>();
  scene.traverse(collect);
  leftTemplePivot.traverse(collect);
  rightTemplePivot.traverse(collect);

  function collect(part: THREE.Object3D) {
    if (!(part instanceof THREE.Mesh) || !(part.material instanceof THREE.MeshStandardMaterial)) return;
    // glTF may share acetate across rims and temples. Keep their catalogue overrides independent.
    const original = part.material;
    const material = original.clone();
    appearance.set(part, { material, colour: original.color.clone(), opacity: original.opacity });
    part.material = material;
    sourceMaterials.add(original);
  }

  function updateAppearance(colorway: FrameColorway, tintId: LensTintId) {
    const tint = LENS_TINTS[tintId];
    for (const [part, entry] of appearance) {
      const { material, colour, opacity } = entry;
      if (part.name.startsWith('Lens_')) {
        const baseTint = tintId === frame.colorways[0].defaultTint;
        material.color.set(baseTint ? colour : tint.hex);
        material.opacity = baseTint ? opacity : tint.opacity;
      } else {
        const override = part.name.startsWith('Temple_') ? colorway.templeHex : colorway.frameHex;
        material.color.set(colorway.id === frame.colorways[0].id ? colour : override);
      }
      material.transparent = material.opacity < 1;
      material.depthWrite = !material.transparent;
      material.needsUpdate = true;
    }
  }

  return {
    synthetic: meta.synthetic === true,
    rig: {
      group, leftTemplePivot, rightTemplePivot, updateAppearance,
      setFold(progress) {
        leftTemplePivot.rotation.y = -1.42 * progress;
        rightTemplePivot.rotation.y = 1.48 * progress;
      },
      dispose() {
        disposeModel(model);
        sourceMaterials.forEach((material) => material.dispose());
      }
    }
  };
}
