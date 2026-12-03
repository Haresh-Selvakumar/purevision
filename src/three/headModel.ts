import * as THREE from 'three';
import { FaceShape } from '../types/eyewear';

export interface StudioHeadRig {
  group: THREE.Group;
  setFaceShape: (shape: FaceShape) => void;
  setSkinTone: (hex: string) => void;
  dispose: () => void;
}

const FACE_PROPORTIONS: Record<FaceShape, { sx: number; sy: number; sz: number; jawScale: number }> = {
  Oval: { sx: 1.0, sy: 1.08, sz: 1.0, jawScale: 0.86 },
  Round: { sx: 1.08, sy: 0.96, sz: 1.04, jawScale: 0.95 },
  Square: { sx: 1.06, sy: 1.02, sz: 1.02, jawScale: 1.06 },
  Heart: { sx: 1.04, sy: 1.05, sz: 0.98, jawScale: 0.78 },
  Diamond: { sx: 1.07, sy: 1.06, sz: 1.0, jawScale: 0.82 }
};

/**
 * Builds a minimalist sculptural atelier mannequin bust for 3D Studio Try-On
 * so eyewear proportions and bridge fit are instantly legible without webcam access.
 */
export function buildStudioHead(skinHex: string, faceShape: FaceShape): StudioHeadRig {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(skinHex),
    roughness: 0.52,
    metalness: 0.02,
    clearcoat: 0.14,
    clearcoatRoughness: 0.55
  });

  const subtleFeatureMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(skinHex).multiplyScalar(0.84),
    roughness: 0.65
  });

  const browHairMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#231d19'),
    roughness: 0.8
  });

  const pedestalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#13211e'),
    roughness: 0.35,
    metalness: 0.45
  });

  disposables.push(skinMat, subtleFeatureMat, browHairMat, pedestalMat);

  const headPivot = new THREE.Group();

  // Cranium / Facial Sculpt
  const craniumGeo = new THREE.SphereGeometry(0.95, 42, 36);
  craniumGeo.scale(0.92, 1.18, 1.02);
  disposables.push(craniumGeo);
  const cranium = new THREE.Mesh(craniumGeo, skinMat);
  cranium.position.set(0, 0.18, -0.82);
  headPivot.add(cranium);

  // Cheekbone / Jaw Taper
  const jawGeo = new THREE.SphereGeometry(0.76, 32, 24);
  jawGeo.scale(0.95, 0.98, 0.92);
  disposables.push(jawGeo);
  const jaw = new THREE.Mesh(jawGeo, skinMat);
  jaw.position.set(0, -0.35, -0.78);
  headPivot.add(jaw);

  // Sculpted Nose Bridge (aligned exactly behind glasses bridge at z ≈ 0.06)
  const noseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.25, 0.06),
    new THREE.Vector3(0, 0.06, 0.14),
    new THREE.Vector3(0, -0.14, 0.21),
    new THREE.Vector3(0, -0.22, 0.14)
  ]);
  const noseGeo = new THREE.TubeGeometry(noseCurve, 18, 0.082, 14, false);
  disposables.push(noseGeo);
  const nose = new THREE.Mesh(noseGeo, skinMat);
  headPivot.add(nose);

  // Minimalist Brow Ridges
  const browGeo = new THREE.CapsuleGeometry(0.03, 0.28, 6, 10);
  browGeo.rotateZ(Math.PI / 2);
  disposables.push(browGeo);
  for (const side of [-1, 1] as const) {
    const brow = new THREE.Mesh(browGeo, browHairMat);
    brow.position.set(side * 0.38, 0.34, 0.02);
    brow.rotation.z = side * -0.09;
    brow.rotation.y = side * -0.24;
    headPivot.add(brow);
  }

  // Ears (where temple tips rest)
  const earGeo = new THREE.SphereGeometry(0.16, 16, 16);
  earGeo.scale(0.45, 1.25, 0.72);
  disposables.push(earGeo);
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(earGeo, subtleFeatureMat);
    ear.position.set(side * 0.94, 0.0, -0.82);
    headPivot.add(ear);
  }

  // Neck & Bust Pedestal
  const neckGeo = new THREE.CylinderGeometry(0.44, 0.52, 1.05, 28);
  disposables.push(neckGeo);
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.set(0, -1.2, -0.92);
  headPivot.add(neck);

  const shoulderGeo = new THREE.CylinderGeometry(0.54, 1.32, 0.55, 36);
  shoulderGeo.scale(1.22, 1, 0.75);
  disposables.push(shoulderGeo);
  const shoulders = new THREE.Mesh(shoulderGeo, pedestalMat);
  shoulders.position.set(0, -1.88, -0.94);
  headPivot.add(shoulders);

  group.add(headPivot);

  const setFaceShape = (nextShape: FaceShape) => {
    const p = FACE_PROPORTIONS[nextShape];
    cranium.scale.set(p.sx, p.sy, p.sz);
    jaw.scale.set(p.jawScale, 0.95, 0.92);
  };

  const setSkinTone = (hex: string) => {
    skinMat.color.set(hex);
    subtleFeatureMat.color.set(hex).multiplyScalar(0.84);
  };

  setFaceShape(faceShape);

  const dispose = () => {
    for (const d of disposables) {
      d.dispose();
    }
  };

  return {
    group,
    setFaceShape,
    setSkinTone,
    dispose
  };
}
