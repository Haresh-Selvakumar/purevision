import * as THREE from 'three';
import { LENS_TINTS } from '../data/catalog';
import { FrameColorway, FrameShape, LensTintId } from '../types/eyewear';

export interface GlassesRig {
  group: THREE.Group;
  leftTemplePivot: THREE.Group;
  rightTemplePivot: THREE.Group;
  setFold: (progress: number) => void;
  updateAppearance: (colorway: FrameColorway, tintId: LensTintId) => void;
  dispose: () => void;
}

/**
 * Generates normalized 2D points around (0, 0) for the right eye lens contour.
 * Mirroring X creates the left eye lens contour symmetrically.
 */
function getLensContourPoints(shape: FrameShape, scale = 1): THREE.Vector2[] {
  const pts: THREE.Vector2[] = [];
  const steps = 48;

  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    let x = 0;
    let y = 0;

    switch (shape) {
      case 'round': {
        x = c * 0.44;
        y = s * 0.43 - (s < 0 ? 0.02 * Math.abs(s) : 0);
        break;
      }
      case 'wayfarer': {
        const superX = Math.sign(c) * Math.pow(Math.abs(c), 0.55) * 0.48;
        const superY = Math.sign(s) * Math.pow(Math.abs(s), 0.6) * 0.37;
        // Slight outward flare at upper temporal corner
        x = superX + (s > 0 && c > 0 ? 0.04 * s : 0);
        y = superY - (c < -0.3 && s < 0 ? 0.02 : 0);
        break;
      }
      case 'aviator': {
        const rx = c * 0.5;
        const ry = s * 0.42;
        // Classic teardrop drop on lower temporal quadrant
        const drop = s < 0 ? -0.11 * Math.pow(Math.abs(s), 1.3) * (0.65 + 0.35 * c) : 0;
        const flatTop = s > 0.55 ? (s - 0.55) * 0.14 : 0;
        x = rx;
        y = ry + drop - flatTop;
        break;
      }
      case 'cat-eye': {
        const baseX = Math.sign(c) * Math.pow(Math.abs(c), 0.65) * 0.48;
        const baseY = Math.sign(s) * Math.pow(Math.abs(s), 0.72) * 0.34;
        // Upswept wing on outer top corner (x > 0, y > 0)
        const wingLift = baseX > 0 && baseY > 0 ? baseX * 0.28 : 0;
        const innerTaper = baseX < 0 ? -baseX * 0.06 : 0;
        x = baseX + (baseY > 0 && baseX > 0 ? 0.06 : 0);
        y = baseY + wingLift - innerTaper;
        break;
      }
      case 'geometric': {
        // Softened octagonal contour
        const octSteps = 8;
        const seg = Math.floor((i / steps) * octSteps);
        const nextSeg = (seg + 1) % octSteps;
        const localT = ((i / steps) * octSteps) % 1;
        const a0 = (seg / octSteps) * Math.PI * 2 + Math.PI / 8;
        const a1 = (nextSeg / octSteps) * Math.PI * 2 + Math.PI / 8;
        const r = 0.46;
        const x0 = Math.cos(a0) * r * 1.05;
        const y0 = Math.sin(a0) * r * 0.88;
        const x1 = Math.cos(a1) * r * 1.05;
        const y1 = Math.sin(a1) * r * 0.88;
        x = THREE.MathUtils.lerp(x0, x1, localT);
        y = THREE.MathUtils.lerp(y0, y1, localT);
        break;
      }
      case 'rimless': {
        x = Math.sign(c) * Math.pow(Math.abs(c), 0.58) * 0.49;
        y = Math.sign(s) * Math.pow(Math.abs(s), 0.64) * 0.32;
        break;
      }
    }

    pts.push(new THREE.Vector2(x * scale, y * scale));
  }

  return pts;
}

function mirrorContourX(points: THREE.Vector2[]): THREE.Vector2[] {
  return [...points].reverse().map((p) => new THREE.Vector2(-p.x, p.y));
}

function offsetContour(points: THREE.Vector2[], offset: number): THREE.Vector2[] {
  const center = new THREE.Vector2();
  for (const p of points) center.add(p);
  center.divideScalar(points.length);

  return points.map((p) => {
    const dir = p.clone().sub(center).normalize();
    return p.clone().addScaledVector(dir, offset);
  });
}

function createClosedShape(points: THREE.Vector2[]): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i].x, points[i].y);
  }
  shape.closePath();
  return shape;
}

function createRimGeometry(innerPts: THREE.Vector2[], thickness: number, depth: number): THREE.ExtrudeGeometry {
  const outerPts = offsetContour(innerPts, thickness);
  const outerShape = createClosedShape(outerPts);
  const holePath = new THREE.Path();
  const holePts = [...innerPts].reverse();
  holePath.moveTo(holePts[0].x, holePts[0].y);
  for (let i = 1; i < holePts.length; i++) {
    holePath.lineTo(holePts[i].x, holePts[i].y);
  }
  holePath.closePath();
  outerShape.holes.push(holePath);

  const geo = new THREE.ExtrudeGeometry(outerShape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 32
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createTempleGeometry(side: 1 | -1): THREE.TubeGeometry {
  // Smooth curve from hinge lug backward along skull and gentle drop behind ear
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.02, 0.005, -0.45),
    new THREE.Vector3(side * 0.03, 0.0, -1.15),
    new THREE.Vector3(side * 0.01, -0.05, -1.58),
    new THREE.Vector3(-side * 0.025, -0.22, -1.78),
    new THREE.Vector3(-side * 0.04, -0.34, -1.84)
  ]);
  return new THREE.TubeGeometry(curve, 32, 0.026, 12, false);
}

export function buildGlassesRig(
  shape: FrameShape,
  colorway: FrameColorway,
  tintId: LensTintId
): GlassesRig {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const tint = LENS_TINTS[tintId] ?? LENS_TINTS['clear-ar'];

  const frameMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorway.frameHex),
    roughness: colorway.translucent ? 0.14 : 0.26,
    metalness: shape === 'aviator' || shape === 'rimless' ? 0.78 : 0.12,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    transparent: Boolean(colorway.translucent),
    opacity: colorway.translucent ? 0.84 : 1
  });

  const templeMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorway.templeHex),
    roughness: 0.24,
    metalness: shape === 'aviator' || shape === 'rimless' ? 0.82 : 0.2,
    clearcoat: 0.75,
    clearcoatRoughness: 0.15
  });

  const metalMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorway.metalHex),
    roughness: 0.22,
    metalness: 0.9
  });

  const lensMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(tint.hex),
    transparent: true,
    opacity: tint.opacity,
    roughness: 0.04,
    metalness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    iridescence: 0.45,
    iridescenceIOR: 1.32,
    reflectivity: 0.95,
    side: THREE.DoubleSide
  });

  const padMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eef2f0'),
    transparent: true,
    opacity: 0.72,
    roughness: 0.2
  });

  disposables.push(frameMaterial, templeMaterial, metalMaterial, lensMaterial, padMaterial);

  const eyeOffset = 0.62;
  const rimThickness = shape === 'aviator' ? 0.036 : shape === 'round' ? 0.048 : 0.068;
  const rimDepth = shape === 'aviator' ? 0.032 : 0.052;

  const rightContour = getLensContourPoints(shape, 1);
  const leftContour = mirrorContourX(rightContour);

  // Lenses
  const rightLensShape = createClosedShape(rightContour);
  const leftLensShape = createClosedShape(leftContour);
  const rightLensGeo = new THREE.ShapeGeometry(rightLensShape, 32);
  const leftLensGeo = new THREE.ShapeGeometry(leftLensShape, 32);
  disposables.push(rightLensGeo, leftLensGeo);

  const rightLensMesh = new THREE.Mesh(rightLensGeo, lensMaterial);
  rightLensMesh.position.set(eyeOffset, 0, 0.005);
  rightLensMesh.rotation.y = 0.05;

  const leftLensMesh = new THREE.Mesh(leftLensGeo, lensMaterial);
  leftLensMesh.position.set(-eyeOffset, 0, 0.005);
  leftLensMesh.rotation.y = -0.05;

  group.add(rightLensMesh, leftLensMesh);

  // Rims (or Rimless screw mounts)
  if (shape !== 'rimless') {
    const rightRimGeo = createRimGeometry(rightContour, rimThickness, rimDepth);
    const leftRimGeo = createRimGeometry(leftContour, rimThickness, rimDepth);
    disposables.push(rightRimGeo, leftRimGeo);

    const rightRim = new THREE.Mesh(rightRimGeo, frameMaterial);
    rightRim.position.set(eyeOffset, 0, 0);
    rightRim.rotation.y = 0.05;

    const leftRim = new THREE.Mesh(leftRimGeo, frameMaterial);
    leftRim.position.set(-eyeOffset, 0, 0);
    leftRim.rotation.y = -0.05;

    group.add(rightRim, leftRim);
  } else {
    // Rimless delicate compression mounts
    const pinGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.05, 12);
    pinGeo.rotateX(Math.PI / 2);
    disposables.push(pinGeo);
    const pinPositions: Array<[number, number]> = [
      [eyeOffset - 0.43, 0.05],
      [eyeOffset + 0.44, 0.06],
      [-eyeOffset + 0.43, 0.05],
      [-eyeOffset - 0.44, 0.06]
    ];
    for (const [px, py] of pinPositions) {
      const pin = new THREE.Mesh(pinGeo, metalMaterial);
      pin.position.set(px, py, 0.01);
      group.add(pin);
    }
  }

  // Sculpted Nose Bridge
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.2, 0.07, 0.01),
    new THREE.Vector3(-0.08, 0.13, 0.03),
    new THREE.Vector3(0.08, 0.13, 0.03),
    new THREE.Vector3(0.2, 0.07, 0.01)
  ]);
  const bridgeGeo = new THREE.TubeGeometry(bridgeCurve, 18, shape === 'rimless' || shape === 'aviator' ? 0.019 : 0.034, 12, false);
  disposables.push(bridgeGeo);
  const bridgeMesh = new THREE.Mesh(
    bridgeGeo,
    shape === 'rimless' || shape === 'aviator' ? metalMaterial : frameMaterial
  );
  group.add(bridgeMesh);

  // Aviator double browbar
  if (shape === 'aviator') {
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.38, 0.36, 0.01),
      new THREE.Vector3(0, 0.39, 0.025),
      new THREE.Vector3(0.38, 0.36, 0.01)
    ]);
    const browGeo = new THREE.TubeGeometry(browCurve, 20, 0.02, 10, false);
    disposables.push(browGeo);
    group.add(new THREE.Mesh(browGeo, metalMaterial));
  }

  // Metallic Nose Pads
  const padGeo = new THREE.SphereGeometry(0.038, 12, 10);
  padGeo.scale(0.65, 1.35, 0.45);
  disposables.push(padGeo);

  const padArmGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.11, 8);
  disposables.push(padArmGeo);

  for (const side of [-1, 1] as const) {
    const pad = new THREE.Mesh(padGeo, padMaterial);
    pad.position.set(side * 0.16, -0.08, -0.065);
    pad.rotation.set(0.15, side * -0.4, side * 0.18);
    group.add(pad);

    const arm = new THREE.Mesh(padArmGeo, metalMaterial);
    arm.position.set(side * 0.17, -0.02, -0.03);
    arm.rotation.z = side * 0.3;
    arm.rotation.x = 0.4;
    group.add(arm);
  }

  // Hinge Lugs & Accent Pins
  const lugGeo = new THREE.BoxGeometry(0.11, 0.065, 0.06);
  const hingePinGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.075, 10);
  disposables.push(lugGeo, hingePinGeo);

  const rightLugX = eyeOffset + (shape === 'round' ? 0.44 : 0.49);
  const leftLugX = -rightLugX;
  const lugY = shape === 'cat-eye' ? 0.16 : 0.08;

  const rightLug = new THREE.Mesh(lugGeo, frameMaterial);
  rightLug.position.set(rightLugX, lugY, -0.01);
  const rightPin = new THREE.Mesh(hingePinGeo, metalMaterial);
  rightPin.position.set(rightLugX + 0.02, lugY, -0.02);

  const leftLug = new THREE.Mesh(lugGeo, frameMaterial);
  leftLug.position.set(leftLugX, lugY, -0.01);
  const leftPin = new THREE.Mesh(hingePinGeo, metalMaterial);
  leftPin.position.set(leftLugX - 0.02, lugY, -0.02);

  group.add(rightLug, rightPin, leftLug, leftPin);

  // Hinged Temples
  const rightTemplePivot = new THREE.Group();
  rightTemplePivot.position.set(rightLugX + 0.03, lugY, -0.025);
  const rightTempleGeo = createTempleGeometry(1);
  disposables.push(rightTempleGeo);
  const rightTempleMesh = new THREE.Mesh(rightTempleGeo, templeMaterial);
  rightTemplePivot.add(rightTempleMesh);

  const leftTemplePivot = new THREE.Group();
  leftTemplePivot.position.set(leftLugX - 0.03, lugY, -0.025);
  const leftTempleGeo = createTempleGeometry(-1);
  disposables.push(leftTempleGeo);
  const leftTempleMesh = new THREE.Mesh(leftTempleGeo, templeMaterial);
  leftTemplePivot.add(leftTempleMesh);

  // Subtle metallic temple sleeve accent
  const accentGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.16, 12);
  accentGeo.rotateX(Math.PI / 2);
  disposables.push(accentGeo);
  const rightAccent = new THREE.Mesh(accentGeo, metalMaterial);
  rightAccent.position.set(0.005, 0, -0.1);
  rightTemplePivot.add(rightAccent);

  const leftAccent = new THREE.Mesh(accentGeo, metalMaterial);
  leftAccent.position.set(-0.005, 0, -0.1);
  leftTemplePivot.add(leftAccent);

  group.add(rightTemplePivot, leftTemplePivot);

  // Center the glasses pivot nicely
  group.position.z = 0.25;

  const setFold = (progress: number) => {
    const clamped = THREE.MathUtils.clamp(progress, 0, 1);
    // Open = 0 rad, Folded inward ~ 1.48 rad (~85 deg)
    rightTemplePivot.rotation.y = clamped * 1.48;
    leftTemplePivot.rotation.y = -clamped * 1.42;
  };

  const updateAppearance = (nextColorway: FrameColorway, nextTintId: LensTintId) => {
    const nextTint = LENS_TINTS[nextTintId] ?? LENS_TINTS['clear-ar'];
    frameMaterial.color.set(nextColorway.frameHex);
    frameMaterial.transparent = Boolean(nextColorway.translucent);
    frameMaterial.opacity = nextColorway.translucent ? 0.84 : 1;
    frameMaterial.roughness = nextColorway.translucent ? 0.14 : 0.26;
    frameMaterial.needsUpdate = true;

    templeMaterial.color.set(nextColorway.templeHex);
    metalMaterial.color.set(nextColorway.metalHex);

    lensMaterial.color.set(nextTint.hex);
    lensMaterial.opacity = nextTint.opacity;
    lensMaterial.needsUpdate = true;
  };

  const dispose = () => {
    for (const item of disposables) {
      item.dispose();
    }
  };

  return {
    group,
    leftTemplePivot,
    rightTemplePivot,
    setFold,
    updateAppearance,
    dispose
  };
}
