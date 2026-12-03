import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildGlassesRig, GlassesRig } from '../three/glassesBuilder';
import { EyewearFrame, FrameColorway, LensTintId } from '../types/eyewear';

interface ThreeGlassesCanvasProps {
  frame: EyewearFrame;
  colorway: FrameColorway;
  tintId: LensTintId;
  foldProgress?: number;
  autoRotate?: boolean;
  className?: string;
}

export const ThreeGlassesCanvas: React.FC<ThreeGlassesCanvasProps> = ({
  frame,
  colorway,
  tintId,
  foldProgress = 0,
  autoRotate = true,
  className
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<GlassesRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const foldRef = useRef(foldProgress);
  const autoRotateRef = useRef(autoRotate);

  foldRef.current = foldProgress;
  autoRotateRef.current = autoRotate;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 390;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0.35, 0.28, 3.8);
    camera.lookAt(0, 0, -0.35);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio Three-Point + Rim Lighting
    const ambient = new THREE.AmbientLight('#f7f4ee', 1.35);
    const keyLight = new THREE.DirectionalLight('#fff6e5', 2.4);
    keyLight.position.set(2.8, 3.2, 3.6);
    const fillLight = new THREE.DirectionalLight('#8ce0cf', 1.25);
    fillLight.position.set(-3.2, 1.2, 2.5);
    const rimLight = new THREE.DirectionalLight('#e8c488', 1.6);
    rimLight.position.set(0.4, 2.4, -3.5);
    scene.add(ambient, keyLight, fillLight, rimLight);

    // Subtle reflective floor ring
    const ringGeo = new THREE.RingGeometry(1.15, 1.175, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#d4af7a',
      transparent: true,
      opacity: 0.24
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(0, -0.78, -0.4);
    scene.add(ring);

    const rig = buildGlassesRig(frame.shape, colorway, tintId);
    rig.setFold(foldRef.current);
    scene.add(rig.group);
    rigRef.current = rig;

    // Pointer drag orbit with silky gallery turntable settle-in
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.38;
    let targetRotX = 0.12;
    let currentRotY = targetRotY - 0.65;
    let currentRotX = targetRotX;

    const canvas = renderer.domElement;
    canvas.style.cursor = 'grab';
    canvas.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotY += dx * 0.009;
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.006, -0.65, 0.65);
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      canvas.style.cursor = 'grab';
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = entry.contentRect.width;
      const h = entry.contentRect.height;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!isDragging && autoRotateRef.current && !reducedMotion) {
        targetRotY += 0.0035;
      }

      currentRotY += (targetRotY - currentRotY) * 0.08;
      currentRotX += (targetRotX - currentRotX) * 0.08;

      if (rigRef.current) {
        rigRef.current.group.rotation.y = currentRotY;
        rigRef.current.group.rotation.x = currentRotX;
        rigRef.current.group.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.04;
      }

      if (!reducedMotion) {
        rimLight.position.x = Math.sin(elapsed * 0.7) * 2.6;
        rimLight.position.y = 2.1 + Math.cos(elapsed * 0.5) * 0.5;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      rigRef.current?.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, [frame.shape]);

  useEffect(() => {
    rigRef.current?.updateAppearance(colorway, tintId);
  }, [colorway, tintId]);

  useEffect(() => {
    rigRef.current?.setFold(foldProgress);
  }, [foldProgress]);

  return <div ref={containerRef} className={className} aria-label={`Interactive 3D view of ${frame.name}`} />;
};
