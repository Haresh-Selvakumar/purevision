import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Camera,
  Download,
  Eye,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Upload,
  UserCheck
} from 'lucide-react';
import { EYEWEAR_CATALOG, LENS_TINTS } from '../data/catalog';
import { buildGlassesRig, GlassesRig } from '../three/glassesBuilder';
import { loadPublishedEyewear } from '../three/publishedEyewear';
import { buildStudioHead, StudioHeadRig } from '../three/headModel';
import { EyewearFrame, FaceShape, FrameColorway, LensTintId } from '../types/eyewear';

type TryOnMode = 'studio' | 'camera' | 'photo';

interface VirtualTryOnStudioProps {
  activeFrame: EyewearFrame;
  activeColorway: FrameColorway;
  activeTint: LensTintId;
  onSelectFrame: (frame: EyewearFrame) => void;
  onSelectColorway: (colorway: FrameColorway) => void;
  onSelectTint: (tint: LensTintId) => void;
  onOpenPrescriptionModal: (frame: EyewearFrame, colorway: FrameColorway, tint: LensTintId) => void;
}

const SKIN_TONES = [
  { label: 'Porcelain', hex: '#efd2c0' },
  { label: 'Warm Ivory', hex: '#dfb799' },
  { label: 'Wheat', hex: '#c89268' },
  { label: 'Caramel', hex: '#9a6542' },
  { label: 'Espresso', hex: '#5f3b26' }
];

const FACE_SHAPES: FaceShape[] = ['Oval', 'Round', 'Square', 'Heart', 'Diamond'];

export const VirtualTryOnStudio: React.FC<VirtualTryOnStudioProps> = ({
  activeFrame,
  activeColorway,
  activeTint,
  onSelectFrame,
  onSelectColorway,
  onSelectTint,
  onOpenPrescriptionModal
}) => {
  const [mode, setMode] = useState<TryOnMode>('studio');
  const [faceShape, setFaceShape] = useState<FaceShape>('Oval');
  const [skinTone, setSkinTone] = useState(SKIN_TONES[2].hex);
  const [pdMm, setPdMm] = useState(63);
  const [foldProgress, setFoldProgress] = useState(0);
  const [publishedAsset, setPublishedAsset] = useState<{ sku: string; synthetic: boolean } | null>(null);
  const latestAppearance = useRef({ activeColorway, activeTint, foldProgress });
  latestAppearance.current = { activeColorway, activeTint, foldProgress };
  const [overlayOffset, setOverlayOffset] = useState({ x: 0, y: 0.08 });
  const [overlayTilt, setOverlayTilt] = useState({ yaw: 0, pitch: 0.04, roll: 0 });

  // Camera & Photo states
  const [cameraStatus, setCameraStatus] = useState<'idle' | 'active' | 'error'>('idle');
  const [cameraError, setCameraError] = useState('');
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const photoImgRef = useRef<HTMLImageElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const glassesRigRef = useRef<GlassesRig | null>(null);
  const headRigRef = useRef<StudioHeadRig | null>(null);
  const glassesAnchorRef = useRef<THREE.Group | null>(null);

  const modeRef = useRef(mode);
  modeRef.current = mode;
  const pdRef = useRef(pdMm);
  pdRef.current = pdMm;
  const offsetRef = useRef(overlayOffset);
  offsetRef.current = overlayOffset;
  const tiltRef = useRef(overlayTilt);
  tiltRef.current = overlayTilt;

  // Start / Stop webcam cleanly when switching modes
  useEffect(() => {
    let cancelled = false;

    const stopStream = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };

    if (mode === 'camera') {
      setCameraStatus('idle');
      setCameraError('');
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraStatus('error');
        setCameraError('Camera API is unavailable in this browser context. Try Photo Upload or 3D Studio Bust.');
        return;
      }
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
        .then((stream) => {
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            void videoRef.current.play();
          }
          setCameraStatus('active');
        })
        .catch(() => {
          if (!cancelled) {
            setCameraStatus('error');
            setCameraError(
              'Camera permission was declined or no webcam was detected. Switch to Photo Upload or 3D Studio Bust below.'
            );
          }
        });
    } else {
      stopStream();
      setCameraStatus('idle');
    }

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [mode]);

  // Initialize Three.js Studio Scene
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    const width = host.clientWidth || 640;
    const height = host.clientHeight || 480;

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, 0.05, 4.4);
    camera.lookAt(0, 0, -0.3);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Studio Lighting
    const ambient = new THREE.AmbientLight('#f7f4ee', 1.25);
    const keyLight = new THREE.DirectionalLight('#fff2df', 2.35);
    keyLight.position.set(2.4, 3.2, 4.0);
    const fillLight = new THREE.DirectionalLight('#91ded0', 1.1);
    fillLight.position.set(-3.0, 1.0, 2.5);
    const rimLight = new THREE.DirectionalLight('#e8c488', 1.4);
    rimLight.position.set(0, 2.4, -3.5);
    scene.add(ambient, keyLight, fillLight, rimLight);

    const studioPivot = new THREE.Group();
    scene.add(studioPivot);

    const headRig = buildStudioHead(skinTone, faceShape);
    headRigRef.current = headRig;
    studioPivot.add(headRig.group);

    const glassesAnchor = new THREE.Group();
    glassesAnchorRef.current = glassesAnchor;
    studioPivot.add(glassesAnchor);

    // Drag interactions: orbit in studio mode, position glasses in camera/photo mode
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let studioYaw = 0.22;
    let studioPitch = 0.06;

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

      if (modeRef.current === 'studio') {
        studioYaw += dx * 0.0085;
        studioPitch = THREE.MathUtils.clamp(studioPitch + dy * 0.006, -0.5, 0.55);
      } else {
        setOverlayOffset((prev) => ({
          x: THREE.MathUtils.clamp(prev.x + dx * 0.0045, -1.3, 1.3),
          y: THREE.MathUtils.clamp(prev.y - dy * 0.0045, -1.0, 1.0)
        }));
      }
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
    resizeObserver.observe(host);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);

      const pdScale = pdRef.current / 63;

      if (modeRef.current === 'studio') {
        headRig.group.visible = true;
        studioPivot.rotation.y += (studioYaw - studioPivot.rotation.y) * 0.1;
        studioPivot.rotation.x += (studioPitch - studioPivot.rotation.x) * 0.1;
        glassesAnchor.position.set(0, 0.11, 0.02);
        glassesAnchor.rotation.set(0, 0, 0);
        glassesAnchor.scale.setScalar(0.86 * pdScale);
      } else {
        headRig.group.visible = false;
        studioPivot.rotation.set(0, 0, 0);
        glassesAnchor.position.set(offsetRef.current.x, offsetRef.current.y, 0.35);
        glassesAnchor.rotation.set(tiltRef.current.pitch, tiltRef.current.yaw, tiltRef.current.roll);
        glassesAnchor.scale.setScalar(0.95 * pdScale);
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
      headRig.dispose();
      glassesRigRef.current?.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const anchor = glassesAnchorRef.current;
    if (!anchor) return;
    const controller = new AbortController();

    function install(rig: GlassesRig) {
      const oldRig = glassesRigRef.current;
      if (oldRig) {
        anchor?.remove(oldRig.group);
        oldRig.dispose();
      }
      const appearance = latestAppearance.current;
      rig.updateAppearance(appearance.activeColorway, appearance.activeTint);
      rig.setFold(appearance.foldProgress);
      anchor?.add(rig.group);
      glassesRigRef.current = rig;
    }

    const appearance = latestAppearance.current;
    setPublishedAsset(null);
    install(buildGlassesRig(activeFrame.shape, appearance.activeColorway, appearance.activeTint));
    async function loadAsset() {
      // Skip the request when a replacement effect already cancelled this frame.
      await Promise.resolve();
      if (controller.signal.aborted) return;
      try {
        const asset = await loadPublishedEyewear(activeFrame, controller.signal);
        if (!asset) return;
        if (controller.signal.aborted) {
          asset.rig.dispose();
          return;
        }
        install(asset.rig);
        setPublishedAsset({ sku: activeFrame.sku, synthetic: asset.synthetic });
      } catch {
        // Keep the procedural frame when the asset service, metadata, or GLB is unavailable.
      }
    }

    void loadAsset();
    return () => controller.abort();
  }, [activeFrame]);

  useEffect(() => {
    glassesRigRef.current?.updateAppearance(activeColorway, activeTint);
  }, [activeColorway, activeTint]);

  useEffect(() => {
    glassesRigRef.current?.setFold(foldProgress);
  }, [foldProgress]);

  useEffect(() => {
    headRigRef.current?.setFaceShape(faceShape);
  }, [faceShape]);

  useEffect(() => {
    headRigRef.current?.setSkinTone(skinTone);
  }, [skinTone]);

  // Optional native FaceDetector auto-tracking in Live Camera AR mode
  useEffect(() => {
    if (mode !== 'camera' || cameraStatus !== 'active') return;
    const FaceDetectorCtor = (window as unknown as { FaceDetector?: new (opts?: object) => { detect: (el: HTMLVideoElement) => Promise<Array<{ boundingBox: DOMRectReadOnly }>> } }).FaceDetector;
    if (!FaceDetectorCtor) return;

    const detector = new FaceDetectorCtor({ fastMode: true, maxDetectedFaces: 1 });
    let active = true;
    const timer = window.setInterval(async () => {
      if (!active || !videoRef.current || videoRef.current.readyState < 2) return;
      try {
        const faces = await detector.detect(videoRef.current);
        if (faces[0] && videoRef.current) {
          const box = faces[0].boundingBox;
          const vw = videoRef.current.videoWidth || 1280;
          const vh = videoRef.current.videoHeight || 720;
          // Mirror X because front camera is mirrored
          const cxNorm = 1 - (box.x + box.width / 2) / vw;
          const cyNorm = (box.y + box.height * 0.39) / vh;
          setOverlayOffset({
            x: THREE.MathUtils.clamp((cxNorm - 0.5) * 2.5, -1.2, 1.2),
            y: THREE.MathUtils.clamp((0.5 - cyNorm) * 1.9, -0.9, 0.9)
          });
        }
      } catch {
        // Ignore transient detector errors
      }
    }, 180);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [mode, cameraStatus]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPhotoUrl(url);
    setOverlayOffset({ x: 0, y: 0.08 });
    setMode('photo');
  };

  const handleLoadSamplePortrait = () => {
    // Generate clean editorial studio portrait SVG data URI so sample works 100% offline
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <defs>
        <radialGradient id="bg" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stop-color="#293d38"/>
          <stop offset="100%" stop-color="#0f1816"/>
        </radialGradient>
        <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#dfb596"/>
          <stop offset="100%" stop-color="#c38e6a"/>
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="url(#bg)"/>
      <ellipse cx="320" cy="465" rx="165" ry="95" fill="#132320"/>
      <rect x="278" y="310" width="84" height="90" rx="34" fill="url(#skin)"/>
      <path d="M210 190 C210 95, 430 95, 430 190 C430 285, 376 348, 320 348 C264 348, 210 285, 210 190 Z" fill="url(#skin)"/>
      <path d="M206 185 C206 85, 434 85, 434 185 C420 128, 375 112, 320 112 C265 112, 220 128, 206 185 Z" fill="#1b1817"/>
      <ellipse cx="268" cy="216" rx="14" ry="8" fill="#ffffff"/>
      <circle cx="268" cy="216" r="5.5" fill="#231c18"/>
      <ellipse cx="372" cy="216" rx="14" ry="8" fill="#ffffff"/>
      <circle cx="372" cy="216" r="5.5" fill="#231c18"/>
      <path d="M244 196 Q268 186 292 195" stroke="#241b17" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M348 195 Q372 186 396 196" stroke="#241b17" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M320 220 L314 264 Q320 272 328 264" stroke="#a67252" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M292 296 Q320 310 348 296" stroke="#8c4e43" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    </svg>`;
    setUploadedPhotoUrl(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
    setOverlayOffset({ x: 0, y: 0.08 });
    setOverlayTilt({ yaw: 0, pitch: 0.04, roll: 0 });
    setMode('photo');
  };

  const handleCaptureSnapshot = () => {
    const glCanvas = rendererRef.current?.domElement;
    if (!glCanvas) return;

    const out = document.createElement('canvas');
    out.width = glCanvas.width;
    out.height = glCanvas.height;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    if (mode === 'camera' && videoRef.current && videoRef.current.readyState >= 2) {
      ctx.save();
      ctx.translate(out.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(videoRef.current, 0, 0, out.width, out.height);
      ctx.restore();
    } else if (mode === 'photo' && photoImgRef.current) {
      ctx.fillStyle = '#0d1413';
      ctx.fillRect(0, 0, out.width, out.height);
      const img = photoImgRef.current;
      const scale = Math.max(out.width / img.naturalWidth, out.height / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (out.width - dw) / 2, (out.height - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#0d1413';
      ctx.fillRect(0, 0, out.width, out.height);
    }

    ctx.drawImage(glCanvas, 0, 0, out.width, out.height);

    // Subtle Atelier Watermark
    ctx.fillStyle = 'rgba(13, 20, 19, 0.72)';
    ctx.fillRect(18, out.height - 54, 340, 36);
    ctx.fillStyle = '#d4af7a';
    ctx.font = '400 13px Helvetica, Arial, sans-serif';
    ctx.fillText(`DAYNERA BY PURE VISION  •  ${activeFrame.name}`, 30, out.height - 31);

    setSnapshotUrl(out.toDataURL('image/png'));
  };

  const isRecommendedForFace = activeFrame.recommendedFaces.includes(faceShape);

  return (
    <section id="try-on-studio" className="studio-section studio-dark">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">
              <Sparkles size={15} aria-hidden="true" />
              Real-Time WebGL 3D &amp; AR Mirror
            </span>
            <h2 className="section-title" style={{ marginBlockStart: '0.5rem', color: 'var(--studio-ink)' }}>
              DAYNERA 3D Virtual Try-On Studio
            </h2>
            <p className="section-lead" style={{ color: 'var(--studio-ink-muted)', marginBlockStart: '0.65rem' }}>
              Rotate sculpted 3D frames across 360°, preview on a calibrated face bust, try live on your webcam, or
              upload a portrait to preview the frame. This visualisation does not measure prescription or wearer PD.
            </p>
            {publishedAsset?.sku === activeFrame.sku && (
              <p className="section-lead" role="status">
                {publishedAsset.synthetic ? 'Synthetic demonstration model' : 'Reviewed frame model'} · Visual try-on
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-outline" onClick={handleCaptureSnapshot}>
              <Download size={16} aria-hidden="true" />
              Capture Look
            </button>
            <button
              type="button"
              className="btn btn-brass"
              onClick={() => onOpenPrescriptionModal(activeFrame, activeColorway, activeTint)}
            >
              <Eye size={16} aria-hidden="true" />
              Add Lenses &amp; Order
            </button>
          </div>
        </div>

        <div className="studio-shell">
          {/* Left: Interactive 3D / AR Viewport */}
          <div className="studio-viewport-card">
            <div className="tablist" role="tablist" aria-label="Virtual Try-On Modes">
              <button
                type="button"
                role="tab"
                className="tab-btn"
                aria-selected={mode === 'studio'}
                onClick={() => setMode('studio')}
              >
                <UserCheck size={16} aria-hidden="true" />
                3D Studio Bust
              </button>
              <button
                type="button"
                role="tab"
                className="tab-btn"
                aria-selected={mode === 'camera'}
                onClick={() => setMode('camera')}
              >
                <Camera size={16} aria-hidden="true" />
                Live Camera AR
              </button>
              <button
                type="button"
                role="tab"
                className="tab-btn"
                aria-selected={mode === 'photo'}
                onClick={() => setMode('photo')}
              >
                <Upload size={16} aria-hidden="true" />
                Photo Upload Try-On
              </button>
            </div>

            <div ref={stageRef} className="studio-stage" style={{ marginBlockStart: '1rem' }}>
              {/* Background layer for Camera or Photo */}
              {mode === 'camera' && (
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  style={{
                    position: 'absolute',
                    inset: 0,
                    inlineSize: '100%',
                    blockSize: '100%',
                    objectFit: 'cover',
                    transform: 'scaleX(-1)'
                  }}
                />
              )}

              {mode === 'photo' && uploadedPhotoUrl && (
                <img
                  ref={photoImgRef}
                  src={uploadedPhotoUrl}
                  alt="Uploaded portrait for virtual eyewear try-on"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    inlineSize: '100%',
                    blockSize: '100%',
                    objectFit: 'cover'
                  }}
                />
              )}

              {/* Three.js WebGL Overlay */}
              <div
                ref={canvasHostRef}
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 2
                }}
                aria-label="Interactive 3D glasses try-on canvas"
              />

              {/* Helpful Camera / Photo Status Overlays */}
              {mode === 'camera' && cameraStatus === 'error' && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 4,
                    display: 'grid',
                    placeItems: 'center',
                    padding: '2rem',
                    background: 'rgba(11, 17, 16, 0.86)',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ maxInlineSize: '36ch', display: 'grid', gap: '0.85rem', justifyItems: 'center' }}>
                    <Camera size={32} color="#d4af7a" aria-hidden="true" />
                    <p style={{ fontSize: '0.95rem', color: 'var(--studio-ink)' }}>{cameraError}</p>
                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                      <button type="button" className="btn btn-brass" onClick={handleLoadSamplePortrait}>
                        Try Sample Portrait
                      </button>
                      <button type="button" className="btn btn-outline" onClick={() => setMode('studio')}>
                        Back to 3D Bust
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {mode === 'photo' && !uploadedPhotoUrl && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 4,
                    display: 'grid',
                    placeItems: 'center',
                    padding: '2rem',
                    background: 'rgba(11, 17, 16, 0.72)',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ display: 'grid', gap: '0.9rem', justifyItems: 'center' }}>
                    <Upload size={32} color="#d4af7a" aria-hidden="true" />
                    <p style={{ maxInlineSize: '34ch', fontSize: '0.95rem' }}>
                      Upload a front-facing selfie to fit 3D frames onto your face, or preview with our studio model.
                    </p>
                    <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                      <label className="btn btn-brass" style={{ cursor: 'pointer' }}>
                        <Upload size={16} aria-hidden="true" />
                        Upload Portrait
                        <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                      </label>
                      <button type="button" className="btn btn-outline" onClick={handleLoadSamplePortrait}>
                        Use Studio Portrait
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Floating Optical Fit Badge */}
              <div
                style={{
                  position: 'absolute',
                  insetBlockStart: '0.85rem',
                  insetInlineStart: '0.85rem',
                  zIndex: 5,
                  display: 'flex',
                  gap: '0.5rem',
                  flexWrap: 'wrap'
                }}
              >
                <span
                  className="font-mono"
                  style={{
                    padding: '0.32rem 0.7rem',
                    borderRadius: '999px',
                    background: 'rgba(13, 20, 19, 0.78)',
                    border: '1px solid rgba(212, 175, 122, 0.35)',
                    fontSize: '0.74rem',
                    color: '#f4f0e8'
                  }}
                >
                  {activeFrame.dimensions.lensWidth}□{activeFrame.dimensions.bridge}-{activeFrame.dimensions.temple} •{' '}
                  {activeFrame.weightGrams}g
                </span>
                <span
                  style={{
                    padding: '0.32rem 0.7rem',
                    borderRadius: '999px',
                    background: isRecommendedForFace ? 'rgba(15, 76, 67, 0.88)' : 'rgba(13, 20, 19, 0.78)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    fontSize: '0.74rem',
                    color: '#f4f0e8'
                  }}
                >
                  {isRecommendedForFace ? `Ideal for ${faceShape} Face` : `Universal Fit (${activeFrame.dimensions.sizeLabel})`}
                </span>
              </div>
            </div>

            {/* Viewport Micro-Controls */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.85rem',
                marginBlockStart: '1rem',
                paddingBlockStart: '0.85rem',
                borderBlockStart: '1px solid var(--studio-border)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.82rem' }}>
                  <span>PD Scale ({pdMm}mm)</span>
                  <input
                    type="range"
                    min={54}
                    max={74}
                    value={pdMm}
                    onChange={(e) => setPdMm(Number(e.target.value))}
                    style={{ accentColor: 'var(--pv-brass-light)' }}
                  />
                </label>

                {mode === 'studio' ? (
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.82rem' }}>
                    <span>Fold Temples</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(foldProgress * 100)}
                      onChange={(e) => setFoldProgress(Number(e.target.value) / 100)}
                      style={{ accentColor: 'var(--pv-brass-light)' }}
                    />
                  </label>
                ) : (
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.82rem' }}>
                    <span>Head Yaw</span>
                    <input
                      type="range"
                      min={-45}
                      max={45}
                      value={Math.round((overlayTilt.yaw * 180) / Math.PI)}
                      onChange={(e) =>
                        setOverlayTilt((prev) => ({ ...prev, yaw: (Number(e.target.value) * Math.PI) / 180 }))
                      }
                      style={{ accentColor: 'var(--pv-brass-light)' }}
                    />
                  </label>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {mode === 'photo' && (
                  <label className="btn btn-outline" style={{ minBlockSize: '2.25rem', paddingInline: '0.85rem', fontSize: '0.8rem', cursor: 'pointer' }}>
                    Change Photo
                    <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                  </label>
                )}
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ minBlockSize: '2.25rem', paddingInline: '0.85rem', fontSize: '0.8rem' }}
                  onClick={() => {
                    setPdMm(63);
                    setFoldProgress(0);
                    setOverlayOffset({ x: 0, y: 0.08 });
                    setOverlayTilt({ yaw: 0, pitch: 0.04, roll: 0 });
                  }}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  Reset Fit
                </button>
              </div>
            </div>

            {/* Snapshot Preview Strip */}
            {snapshotUrl && (
              <div
                style={{
                  marginBlockStart: '1rem',
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--studio-card-elevated)',
                  border: '1px solid var(--studio-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <img
                    src={snapshotUrl}
                    alt="Saved 3D Try-On snapshot"
                    style={{ inlineSize: '84px', blockSize: '63px', objectFit: 'cover', borderRadius: '0.5rem' }}
                  />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Snapshot Ready</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--studio-ink-muted)' }}>
                      {activeFrame.name} • {activeColorway.name}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <a
                    href={snapshotUrl}
                    download={`daynera-tryon-${activeFrame.id}.png`}
                    className="btn btn-brass"
                    style={{ minBlockSize: '2.25rem', fontSize: '0.82rem' }}
                  >
                    <Download size={14} aria-hidden="true" />
                    Download PNG
                  </a>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ minBlockSize: '2.25rem', fontSize: '0.82rem' }}
                    onClick={() => setSnapshotUrl(null)}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Frame, Colorway, Tint & Bust Customizer */}
          <div className="studio-controls-card">
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
                <span className="eyebrow" style={{ fontSize: '0.72rem' }}>
                  <SlidersHorizontal size={13} aria-hidden="true" />
                  Active Frame
                </span>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--studio-ink-muted)' }}>
                  {activeFrame.sku}
                </span>
              </div>
              <h3 className="font-display" style={{ fontSize: '2rem', lineHeight: 1.1, marginBlockStart: '0.25rem' }}>
                {activeFrame.name}
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--studio-ink-muted)', marginBlockStart: '0.3rem' }}>
                {activeFrame.material} • ₹{activeFrame.priceInr.toLocaleString('en-IN')}
              </p>
            </div>

            {/* Switch Frame */}
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBlockEnd: '0.55rem' }}>Switch Silhouette</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.5rem' }}>
                {EYEWEAR_CATALOG.slice(0, 6).map((item) => {
                  const selected = item.id === activeFrame.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectFrame(item)}
                      style={{
                        textAlign: 'start',
                        padding: '0.55rem 0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        border: selected
                          ? '1px solid var(--pv-brass-light)'
                          : '1px solid var(--studio-border)',
                        background: selected ? 'var(--studio-card-elevated)' : 'transparent',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--studio-ink)' }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--studio-ink-muted)', textTransform: 'capitalize' }}>
                        {item.shape} • ₹{item.priceInr.toLocaleString('en-IN')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Colorways */}
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBlockEnd: '0.5rem' }}>
                Frame Finish: <span style={{ color: 'var(--pv-brass-light)' }}>{activeColorway.name}</span>
              </div>
              <div className="swatch-list" role="group" aria-label="Frame finish">
                {activeFrame.colorways.map((cw) => (
                  <button
                    key={cw.id}
                    type="button"
                    className="swatch-btn"
                    aria-label={`Select colorway ${cw.name}`}
                    aria-pressed={cw.id === activeColorway.id}
                    onClick={() => onSelectColorway(cw)}
                  >
                    <span className="swatch-dot" style={{ background: cw.swatchGradient }} />
                  </button>
                ))}
              </div>
            </div>

            {/* Lens Tints */}
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBlockEnd: '0.5rem' }}>
                Optical Tint: <span style={{ color: 'var(--pv-brass-light)' }}>{LENS_TINTS[activeTint].label}</span>
              </div>
              <div className="swatch-list" role="group" aria-label="Optical tint">
                {Object.values(LENS_TINTS).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="swatch-btn"
                    aria-label={`Select lens tint ${t.label}`}
                    aria-pressed={t.id === activeTint}
                    onClick={() => onSelectTint(t.id)}
                  >
                    <span className="swatch-dot" style={{ background: t.swatch }} />
                  </button>
                ))}
              </div>
              <p style={{ fontSize: '0.76rem', color: 'var(--studio-ink-muted)', marginBlockStart: '0.45rem' }}>
                {LENS_TINTS[activeTint].description}
              </p>
            </div>

            {/* Face Shape & Skin Tone (for Studio Bust calibration) */}
            {mode === 'studio' && (
              <div
                style={{
                  paddingTop: '0.9rem',
                  borderTop: '1px solid var(--studio-border)',
                  display: 'grid',
                  gap: '0.85rem'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBlockEnd: '0.45rem' }}>
                    Calibrate Face Shape
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {FACE_SHAPES.map((fs) => (
                      <button
                        key={fs}
                        type="button"
                        onClick={() => setFaceShape(fs)}
                        style={{
                          padding: '0.32rem 0.72rem',
                          borderRadius: '999px',
                          border:
                            fs === faceShape
                              ? '1px solid var(--pv-brass-light)'
                              : '1px solid var(--studio-border)',
                          background: fs === faceShape ? 'var(--pv-brass-light)' : 'transparent',
                          color: fs === faceShape ? '#111615' : 'var(--studio-ink)',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        {fs}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBlockEnd: '0.45rem' }}>Bust Tone</div>
                  <div className="swatch-list" role="group" aria-label="Bust tone">
                    {SKIN_TONES.map((st) => (
                      <button
                        key={st.hex}
                        type="button"
                        className="swatch-btn"
                        aria-label={`Skin tone ${st.label}`}
                        aria-pressed={skinTone === st.hex}
                        onClick={() => setSkinTone(st.hex)}
                      >
                        <span className="swatch-dot" style={{ backgroundColor: st.hex }} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
