import React, { useEffect, useRef, useState } from 'react';
import { Check, FileUp, ShieldCheck, X } from 'lucide-react';
import { LENS_PACKAGES, LENS_TINTS } from '../data/catalog';
import {
  EyewearFrame,
  FrameColorway,
  LensPackage,
  LensTintId,
  PrescriptionData
} from '../types/eyewear';
import { FrameIllustration } from './FrameIllustration';

interface PrescriptionModalProps {
  isOpen: boolean;
  frame: EyewearFrame | null;
  colorway: FrameColorway | null;
  initialTint: LensTintId;
  savedPrescription: PrescriptionData | null;
  onClose: () => void;
  onAddToBag: (payload: {
    frame: EyewearFrame;
    colorway: FrameColorway;
    lensPackage: LensPackage;
    lensTint: LensTintId;
    prescription?: PrescriptionData;
  }) => void;
}

const SPH_OPTIONS = [
  '0.00',
  '-0.25',
  '-0.50',
  '-0.75',
  '-1.00',
  '-1.25',
  '-1.50',
  '-1.75',
  '-2.00',
  '-2.50',
  '-3.00',
  '-3.50',
  '-4.00',
  '-5.00',
  '+0.50',
  '+1.00',
  '+1.50',
  '+2.00',
  '+2.50'
];

export const PrescriptionModal: React.FC<PrescriptionModalProps> = ({
  isOpen,
  frame,
  colorway,
  initialTint,
  savedPrescription,
  onClose,
  onAddToBag
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [selectedPkg, setSelectedPkg] = useState<LensPackage>(LENS_PACKAGES[1]);
  const [selectedTint, setSelectedTint] = useState<LensTintId>(initialTint);
  const [lensType, setLensType] = useState<PrescriptionData['lensType']>('Single Vision');
  const [profileName, setProfileName] = useState('Primary Rx');
  const [pd, setPd] = useState(63);
  const [odSph, setOdSph] = useState('-1.25');
  const [odCyl, setOdCyl] = useState('-0.50');
  const [odAxis, setOdAxis] = useState('90');
  const [odAdd, setOdAdd] = useState('0.00');
  const [osSph, setOsSph] = useState('-1.00');
  const [osCyl, setOsCyl] = useState('-0.25');
  const [osAxis, setOsAxis] = useState('85');
  const [osAdd, setOsAdd] = useState('0.00');
  const [uploadedFileName, setUploadedFileName] = useState<string | undefined>(undefined);

  useEffect(() => {
    setSelectedTint(initialTint);
  }, [initialTint, frame?.id]);

  useEffect(() => {
    if (savedPrescription) {
      setProfileName(savedPrescription.profileName);
      setLensType(savedPrescription.lensType);
      setPd(savedPrescription.pd);
      setOdSph(savedPrescription.od.sph);
      setOdCyl(savedPrescription.od.cyl);
      setOdAxis(savedPrescription.od.axis);
      setOdAdd(savedPrescription.od.add);
      setOsSph(savedPrescription.os.sph);
      setOsCyl(savedPrescription.os.cyl);
      setOsAxis(savedPrescription.os.axis);
      setOsAdd(savedPrescription.os.add);
      setUploadedFileName(savedPrescription.uploadedFileName);
    }
  }, [savedPrescription]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Light dismiss fallback for browsers without closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) onClose();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [onClose]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!frame || !colorway) return;

    const prescription: PrescriptionData | undefined =
      selectedPkg.id === 'frame-only'
        ? undefined
        : {
            profileName: profileName.trim() || 'Primary Rx',
            lensType,
            pd,
            od: { sph: odSph, cyl: odCyl, axis: odAxis, add: odAdd },
            os: { sph: osSph, cyl: osCyl, axis: osAxis, add: osAdd },
            uploadedFileName
          };

    onAddToBag({
      frame,
      colorway,
      lensPackage: selectedPkg,
      lensTint: selectedTint,
      prescription
    });
    onClose();
  };

  const totalPrice = (frame?.priceInr ?? 0) + selectedPkg.priceInr;

  return (
    <dialog
      ref={dialogRef}
      className="pv-dialog"
      aria-labelledby="rx-modal-title"
      closedby="any"
      onClose={onClose}
    >
      <div className="dialog-header">
        <div>
          <span className="eyebrow" style={{ fontSize: '0.7rem' }}>
            Pure Vision Digital Glazing Lab
          </span>
          <h1 id="rx-modal-title" className="font-display" style={{ fontSize: '1.75rem', lineHeight: 1.1 }}>
            {frame ? `Configure Lenses — ${frame.name}` : 'Configure Lenses'}
          </h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Close lens configurator" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {frame && colorway && (
        <form onSubmit={handleConfirm} className="dialog-body" style={{ display: 'grid', gap: '1.4rem' }}>
          {/* Selected Frame Banner */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              padding: '0.9rem 1.1rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--pv-sage-mist)',
              border: '1px solid var(--pv-border)',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ inlineSize: '96px', blockSize: '48px' }}>
                <FrameIllustration shape={frame.shape} colorway={colorway} tintId={selectedTint} />
              </div>
              <div>
                <div style={{ fontWeight: 700 }}>{frame.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--pv-slate-ink)' }}>
                  {colorway.name} • {frame.dimensions.lensWidth}□{frame.dimensions.bridge}-{frame.dimensions.temple}
                </div>
              </div>
            </div>
            <div className="font-mono" style={{ fontWeight: 700, fontSize: '1.15rem', color: 'var(--pv-jade)' }}>
              ₹{totalPrice.toLocaleString('en-IN')}
            </div>
          </div>

          {/* Step 1: Lens Package */}
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBlockEnd: '0.6rem' }}>
              1. Select Optical Lens Package
            </div>
            <div style={{ display: 'grid', gap: '0.55rem' }}>
              {LENS_PACKAGES.map((pkg) => {
                const active = pkg.id === selectedPkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPkg(pkg)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '1rem',
                      textAlign: 'start',
                      padding: '0.85rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      border: active ? '2px solid var(--pv-jade)' : '1px solid var(--pv-border)',
                      background: active ? 'var(--pv-jade-tint)' : 'var(--pv-ivory)',
                      cursor: 'pointer'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '0.92rem' }}>{pkg.name}</strong>
                        {pkg.badge && (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              padding: '0.12rem 0.5rem',
                              borderRadius: '999px',
                              background: 'var(--pv-brass-tint)',
                              color: 'var(--pv-obsidian)'
                            }}
                          >
                            {pkg.badge}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--pv-slate-ink)', marginBlockStart: '0.2rem' }}>
                        {pkg.subtitle}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--pv-jade)', marginBlockStart: '0.25rem' }}>
                        {pkg.coatings.join(' • ')}
                      </div>
                    </div>
                    <div className="font-mono" style={{ fontWeight: 700, whiteSpace: 'nowrap', fontSize: '0.92rem' }}>
                      {pkg.priceInr === 0 ? 'Included' : `+₹${pkg.priceInr.toLocaleString('en-IN')}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Optical Tint */}
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBlockEnd: '0.55rem' }}>
              2. Lens Coating / Tint Finish ({LENS_TINTS[selectedTint].label})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              {Object.values(LENS_TINTS).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTint(t.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.4rem 0.75rem',
                    borderRadius: '999px',
                    border: t.id === selectedTint ? '2px solid var(--pv-jade)' : '1px solid var(--pv-border-strong)',
                    background: t.id === selectedTint ? 'var(--pv-jade-tint)' : 'var(--pv-ivory)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <span
                    style={{
                      inlineSize: '14px',
                      blockSize: '14px',
                      borderRadius: '50%',
                      background: t.swatch,
                      border: '1px solid rgba(0,0,0,0.2)'
                    }}
                  />
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Prescription Entry */}
          {selectedPkg.id !== 'frame-only' && (
            <div
              style={{
                padding: '1rem 1.15rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--pv-ivory)',
                border: '1px solid var(--pv-border)',
                display: 'grid',
                gap: '0.9rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <strong style={{ fontSize: '0.92rem' }}>3. Enter Eye Power (Rx) or Upload Prescription</strong>
                <label className="btn btn-outline" style={{ minBlockSize: '2.1rem', fontSize: '0.78rem', cursor: 'pointer' }}>
                  <FileUp size={14} aria-hidden="true" />
                  {uploadedFileName ? `Rx: ${uploadedFileName}` : 'Upload Rx Photo / PDF'}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    hidden
                    onChange={(e) => setUploadedFileName(e.target.files?.[0]?.name)}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <label className="field-label">
                  Vision Type
                  <select
                    className="field-select"
                    value={lensType}
                    onChange={(e) => setLensType(e.target.value as PrescriptionData['lensType'])}
                  >
                    <option>Single Vision</option>
                    <option>Zero Power Blue-Cut</option>
                    <option>Bifocal</option>
                    <option>Progressive HD</option>
                  </select>
                </label>

                <label className="field-label">
                  Pupillary Distance (PD: {pd} mm)
                  <input
                    type="range"
                    min={52}
                    max={76}
                    value={pd}
                    onChange={(e) => setPd(Number(e.target.value))}
                    style={{ accentColor: 'var(--pv-jade)', marginBlockStart: '0.55rem' }}
                  />
                </label>
              </div>

              {lensType !== 'Zero Power Blue-Cut' && (
                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '76px repeat(4, 1fr)', gap: '0.45rem', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.8rem' }}>Right (OD)</strong>
                    <select className="field-select" aria-label="Right Eye SPH" value={odSph} onChange={(e) => setOdSph(e.target.value)}>
                      {SPH_OPTIONS.map((v) => (
                        <option key={v} value={v}>
                          SPH {v}
                        </option>
                      ))}
                    </select>
                    <select className="field-select" aria-label="Right Eye CYL" value={odCyl} onChange={(e) => setOdCyl(e.target.value)}>
                      {['0.00', '-0.25', '-0.50', '-0.75', '-1.00', '-1.50', '-2.00'].map((v) => (
                        <option key={v} value={v}>
                          CYL {v}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      max={180}
                      className="field-input"
                      aria-label="Right Eye Axis"
                      value={odAxis}
                      onChange={(e) => setOdAxis(e.target.value)}
                      placeholder="Axis"
                    />
                    <input
                      type="text"
                      className="field-input"
                      aria-label="Right Eye Add"
                      value={odAdd}
                      onChange={(e) => setOdAdd(e.target.value)}
                      placeholder="Add"
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '76px repeat(4, 1fr)', gap: '0.45rem', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.8rem' }}>Left (OS)</strong>
                    <select className="field-select" aria-label="Left Eye SPH" value={osSph} onChange={(e) => setOsSph(e.target.value)}>
                      {SPH_OPTIONS.map((v) => (
                        <option key={v} value={v}>
                          SPH {v}
                        </option>
                      ))}
                    </select>
                    <select className="field-select" aria-label="Left Eye CYL" value={osCyl} onChange={(e) => setOsCyl(e.target.value)}>
                      {['0.00', '-0.25', '-0.50', '-0.75', '-1.00', '-1.50', '-2.00'].map((v) => (
                        <option key={v} value={v}>
                          CYL {v}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      max={180}
                      className="field-input"
                      aria-label="Left Eye Axis"
                      value={osAxis}
                      onChange={(e) => setOsAxis(e.target.value)}
                      placeholder="Axis"
                    />
                    <input
                      type="text"
                      className="field-input"
                      aria-label="Left Eye Add"
                      value={osAdd}
                      onChange={(e) => setOsAdd(e.target.value)}
                      placeholder="Add"
                    />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--pv-jade)' }}>
                <ShieldCheck size={16} aria-hidden="true" />
                Verified by Pure Vision Master Optometrist before lens edging • Profile saved automatically
              </div>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              paddingBlockStart: '0.75rem',
              borderBlockStart: '1px solid var(--pv-border)',
              flexWrap: 'wrap'
            }}
          >
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)' }}>
                Total (Includes 14-Day Power Exchange Guarantee)
              </div>
              <div className="font-mono" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                ₹{totalPrice.toLocaleString('en-IN')}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" autoFocus>
                <Check size={16} aria-hidden="true" />
                Add Configured Pair to Bag
              </button>
            </div>
          </div>
        </form>
      )}
    </dialog>
  );
};
