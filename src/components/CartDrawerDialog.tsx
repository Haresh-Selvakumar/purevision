import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { LENS_TINTS } from '../data/catalog';
import { PURE_VISION_STORE } from '../data/storeInfo';
import { CartItem } from '../types/eyewear';
import { FrameIllustration } from './FrameIllustration';

interface CartDrawerDialogProps {
  isOpen: boolean;
  items: CartItem[];
  goldActive: boolean;
  onToggleGold: () => void;
  onClose: () => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
}

export const CartDrawerDialog: React.FC<CartDrawerDialogProps> = ({
  isOpen,
  items,
  goldActive,
  onToggleGold,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [applyExchange, setApplyExchange] = useState(false);
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      setOrderPlacedId(null);
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const pricing = useMemo(() => {
    const unitPrices: number[] = [];
    let rawSubtotal = 0;

    for (const item of items) {
      const unit = item.frame.priceInr + item.lensPackage.priceInr;
      rawSubtotal += unit * item.quantity;
      for (let i = 0; i < item.quantity; i++) {
        unitPrices.push(item.frame.priceInr);
      }
    }

    // Pure Vision Gold BOGO: every 2nd frame is free (sorted lowest frame price free per pair)
    let bogoSavings = 0;
    if (goldActive && unitPrices.length >= 2) {
      const sorted = [...unitPrices].sort((a, b) => a - b);
      const freeCount = Math.floor(sorted.length / 2);
      for (let i = 0; i < freeCount; i++) {
        bogoSavings += sorted[i];
      }
    }

    const goldFee = goldActive ? 600 : 0;
    const exchangeDiscount = applyExchange && items.length > 0 ? 700 : 0;
    const finalTotal = Math.max(0, rawSubtotal - bogoSavings - exchangeDiscount + goldFee);

    return { rawSubtotal, bogoSavings, goldFee, exchangeDiscount, finalTotal };
  }, [items, goldActive, applyExchange]);

  const handleCheckout = () => {
    const orderId = `DYN-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderPlacedId(orderId);
    onClearCart();
  };

  return (
    <dialog
      ref={dialogRef}
      className="pv-dialog"
      aria-labelledby="cart-dialog-title"
      closedby="any"
      onClose={onClose}
    >
      <div className="dialog-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <ShoppingBag size={20} color="var(--pv-jade)" aria-hidden="true" />
          <h1 id="cart-dialog-title" className="font-display" style={{ fontSize: '1.75rem' }}>
            Your DAYNERA Optical Bag
          </h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Close shopping bag" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="dialog-body" style={{ display: 'grid', gap: '1.15rem' }}>
        {orderPlacedId ? (
          <div
            role="status"
            style={{
              padding: '2rem 1.25rem',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--pv-jade-tint)',
              border: '1px solid var(--pv-jade)',
              textAlign: 'center',
              display: 'grid',
              gap: '0.75rem',
              justifyItems: 'center'
            }}
          >
            <CheckCircle2 size={38} color="var(--pv-jade)" aria-hidden="true" />
            <h2 className="font-display" style={{ fontSize: '1.9rem' }}>
              Demo Order — {orderPlacedId}
            </h2>
            <p style={{ maxInlineSize: '44ch', fontSize: '0.92rem', color: 'var(--pv-obsidian-soft)' }}>
              This confirmation exists only in your browser. No order, payment or lab request was submitted. Store information:{' '}
              <strong>{PURE_VISION_STORE.addressLine1}, Madipakkam</strong> or call{' '}
              <a href={PURE_VISION_STORE.phoneHref} style={{ color: 'var(--pv-jade)', fontWeight: 700 }}>
                {PURE_VISION_STORE.phoneDisplay}
              </a>{' '}
              for doorstep delivery updates.
            </p>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Continue Exploring
            </button>
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--pv-slate-ink)' }}>
            <p>Your optical bag is currently empty. Try a frame in 3D or select lenses from the catalog.</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {items.map((item) => {
                const unitPrice = item.frame.priceInr + item.lensPackage.priceInr;
                return (
                  <div
                    key={item.cartId}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '100px 1fr auto',
                      gap: '1rem',
                      alignItems: 'center',
                      padding: '0.9rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--pv-ivory)',
                      border: '1px solid var(--pv-border)'
                    }}
                  >
                    <div style={{ blockSize: '54px' }}>
                      <FrameIllustration
                        shape={item.frame.shape}
                        colorway={item.colorway}
                        tintId={item.lensTint}
                      />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700 }}>{item.frame.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)' }}>
                        {item.colorway.name} • {item.lensPackage.name} • {LENS_TINTS[item.lensTint].label}
                      </div>
                      {item.prescription && (
                        <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--pv-jade)', marginBlockStart: '0.2rem' }}>
                          {item.prescription.lensType} | OD {item.prescription.od.sph} | OS {item.prescription.os.sph} | PD{' '}
                          {item.prescription.pd}mm
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBlockStart: '0.5rem' }}>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ minInlineSize: '1.85rem', minBlockSize: '1.85rem' }}
                          aria-label="Decrease quantity"
                          onClick={() => onUpdateQty(item.cartId, -1)}
                        >
                          <Minus size={13} aria-hidden="true" />
                        </button>
                        <span className="font-mono" style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ minInlineSize: '1.85rem', minBlockSize: '1.85rem' }}
                          aria-label="Increase quantity"
                          onClick={() => onUpdateQty(item.cartId, 1)}
                        >
                          <Plus size={13} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ minInlineSize: '1.85rem', minBlockSize: '1.85rem', marginInlineStart: '0.4rem' }}
                          aria-label={`Remove ${item.frame.name}`}
                          onClick={() => onRemoveItem(item.cartId)}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className="font-mono" style={{ fontWeight: 700 }}>
                      ₹{(unitPrice * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Gold BOGO & Old Frame Exchange Toggles */}
            <div style={{ display: 'grid', gap: '0.55rem' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: goldActive ? 'var(--pv-jade-tint)' : 'var(--pv-ivory)',
                  border: goldActive ? '1px solid var(--pv-jade)' : '1px solid var(--pv-border)',
                  cursor: 'pointer'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.86rem', fontWeight: 600 }}>
                  <input type="checkbox" checked={goldActive} onChange={onToggleGold} />
                  <Award size={16} color="var(--pv-jade)" aria-hidden="true" />
                  Pure Vision Gold (Buy 1 Get 1 Frame Free • ₹600/yr)
                </span>
                <span className="font-mono" style={{ fontSize: '0.82rem', color: 'var(--pv-jade)' }}>
                  {pricing.bogoSavings > 0 ? `-₹${pricing.bogoSavings.toLocaleString('en-IN')}` : 'Add 2nd pair'}
                </span>
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: applyExchange ? 'var(--pv-brass-tint)' : 'var(--pv-ivory)',
                  border: '1px solid var(--pv-border)',
                  cursor: 'pointer'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.86rem', fontWeight: 600 }}>
                  <input type="checkbox" checked={applyExchange} onChange={() => setApplyExchange((v) => !v)} />
                  Trade-In Old Eyeglasses at Delivery / Store
                </span>
                <span className="font-mono" style={{ fontSize: '0.82rem' }}>
                  -₹700
                </span>
              </label>
            </div>

            {/* Summary */}
            <div
              style={{
                padding: '1rem 1.15rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--pv-sage-mist)',
                display: 'grid',
                gap: '0.35rem',
                fontSize: '0.88rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Frames &amp; Lenses Subtotal</span>
                <span className="font-mono">₹{pricing.rawSubtotal.toLocaleString('en-IN')}</span>
              </div>
              {goldActive && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Pure Vision Gold Pass (1 Year)</span>
                  <span className="font-mono">+₹{pricing.goldFee}</span>
                </div>
              )}
              {pricing.bogoSavings > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--pv-jade)', fontWeight: 700 }}>
                  <span>Gold BOGO Free Frame Savings</span>
                  <span className="font-mono">-₹{pricing.bogoSavings.toLocaleString('en-IN')}</span>
                </div>
              )}
              {pricing.exchangeDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--pv-jade)', fontWeight: 700 }}>
                  <span>Old Specs Exchange Credit</span>
                  <span className="font-mono">-₹{pricing.exchangeDiscount}</span>
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingBlockStart: '0.5rem',
                  marginBlockStart: '0.35rem',
                  borderBlockStart: '1px solid var(--pv-border-strong)',
                  fontSize: '1.08rem',
                  fontWeight: 700
                }}
              >
                <span>Payable Total</span>
                <span className="font-mono">₹{pricing.finalTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button type="button" className="btn btn-primary" onClick={handleCheckout}>
              Complete Demo Order • ₹{pricing.finalTotal.toLocaleString('en-IN')}
            </button>
          </>
        )}
      </div>
    </dialog>
  );
};
