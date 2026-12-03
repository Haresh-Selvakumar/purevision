import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { EYEWEAR_CATALOG } from '../data/catalog';
import { EyewearFrame } from '../types/eyewear';
import { FrameIllustration } from './FrameIllustration';

interface CompareModalProps {
  isOpen: boolean;
  compareIds: string[];
  onClose: () => void;
  onRemoveCompare: (id: string) => void;
  onTryIn3D: (frame: EyewearFrame) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  compareIds,
  onClose,
  onRemoveCompare,
  onTryIn3D
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const frames = EYEWEAR_CATALOG.filter((f) => compareIds.includes(f.id));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      className="pv-dialog"
      style={{ inlineSize: 'min(920px, calc(100vw - 2rem))' }}
      aria-labelledby="compare-title"
      closedby="any"
      onClose={onClose}
    >
      <div className="dialog-header">
        <div>
          <span className="eyebrow" style={{ fontSize: '0.7rem' }}>
            Side-by-Side Optical Specs
          </span>
          <h1 id="compare-title" className="font-display" style={{ fontSize: '1.75rem' }}>
            Compare Daynera Frames
          </h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Close comparison" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="dialog-body">
        {frames.length === 0 ? (
          <p>Select up to 3 frames from the catalog to compare their optical measurements and materials.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ inlineSize: '100%', borderCollapse: 'collapse', textAlign: 'start', fontSize: '0.88rem' }}>
              <thead>
                <tr>
                  <th style={{ padding: '0.75rem', borderBottom: '1px solid var(--pv-border)' }}>Metric</th>
                  {frames.map((f) => (
                    <th key={f.id} style={{ padding: '0.75rem', borderBottom: '1px solid var(--pv-border)', minInlineSize: '190px' }}>
                      <div style={{ blockSize: '64px', marginBlockEnd: '0.45rem' }}>
                        <FrameIllustration
                          shape={f.shape}
                          colorway={f.colorways[0]}
                          tintId={f.colorways[0].defaultTint}
                        />
                      </div>
                      <div className="font-display" style={{ fontSize: '1.25rem' }}>{f.name}</div>
                      <button
                        type="button"
                        onClick={() => onRemoveCompare(f.id)}
                        style={{ border: 0, background: 'transparent', color: 'var(--pv-slate-ink)', fontSize: '0.75rem', cursor: 'pointer', padding: 0 }}
                      >
                        Remove
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: '0.65rem 0.75rem', fontWeight: 600, borderBottom: '1px solid var(--pv-border)' }}>Price</td>
                  {frames.map((f) => (
                    <td key={f.id} className="font-mono" style={{ padding: '0.65rem 0.75rem', borderBottom: '1px solid var(--pv-border)' }}>
                      ₹{f.priceInr.toLocaleString('en-IN')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td style={{ padding: '0.65rem 0.75rem', fontWeight: 600, borderBottom: '1px solid var(--pv-border)' }}>Material</td>
                  {frames.map((f) => (
                    <td key={f.id} style={{ padding: '0.65rem 0.75rem', borderBottom: '1px solid var(--pv-border)' }}>
                      {f.material}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td style={{ padding: '0.65rem 0.75rem', fontWeight: 600, borderBottom: '1px solid var(--pv-border)' }}>Weight</td>
                  {frames.map((f) => (
                    <td key={f.id} className="font-mono" style={{ padding: '0.65rem 0.75rem', borderBottom: '1px solid var(--pv-border)' }}>
                      {f.weightGrams} grams
                    </td>
                  ))}
                </tr>
                <tr>
                  <td style={{ padding: '0.65rem 0.75rem', fontWeight: 600, borderBottom: '1px solid var(--pv-border)' }}>Dimensions</td>
                  {frames.map((f) => (
                    <td key={f.id} className="font-mono" style={{ padding: '0.65rem 0.75rem', borderBottom: '1px solid var(--pv-border)' }}>
                      {f.dimensions.lensWidth}□{f.dimensions.bridge}-{f.dimensions.temple} ({f.dimensions.totalWidth}mm)
                    </td>
                  ))}
                </tr>
                <tr>
                  <td style={{ padding: '0.65rem 0.75rem', fontWeight: 600, borderBottom: '1px solid var(--pv-border)' }}>Best Face Shapes</td>
                  {frames.map((f) => (
                    <td key={f.id} style={{ padding: '0.65rem 0.75rem', borderBottom: '1px solid var(--pv-border)' }}>
                      {f.recommendedFaces.join(', ')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td style={{ padding: '0.75rem' }} />
                  {frames.map((f) => (
                    <td key={f.id} style={{ padding: '0.75rem' }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ minBlockSize: '2.2rem', fontSize: '0.8rem', inlineSize: '100%' }}
                        onClick={() => {
                          onClose();
                          onTryIn3D(f);
                        }}
                      >
                        Try in 3D Studio
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </dialog>
  );
};
