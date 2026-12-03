import React from 'react';
import {
  Award,
  CheckCircle,
  Clock,
  ExternalLink,
  Glasses,
  MapPin,
  MessageCircle,
  Microscope,
  Phone,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import { getStoreOpenStatus, PURE_VISION_STORE } from '../data/storeInfo';

export const StoreStory: React.FC = () => {
  const storeStatus = getStoreOpenStatus();
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  const pillars = [
    {
      icon: Microscope,
      title: 'Clinical Optical Lab Precision',
      body: 'Every lens is digitally edged and verified by Pure Vision optometrists with 0.01D axis calibration.'
    },
    {
      icon: Glasses,
      title: '14-Day Power Comfort Guarantee',
      body: 'Need an adaptation tweak on your new single-vision or progressive power? Re-glazing is complimentary.'
    },
    {
      icon: Smartphone,
      title: 'Web + App Unified Experience',
      body: 'Install DAYNERA directly as an app on iOS, Android, or desktop with saved prescriptions and AR try-on.'
    },
    {
      icon: Award,
      title: 'Lifetime Store Care & Alignment',
      body: 'Walk into Pure Vision Madipakkam anytime for complimentary ultrasonic cleaning and nose-pad swaps.'
    }
  ];

  return (
    <section id="atelier-story" style={{ paddingBlock: 'clamp(3.5rem, 2.5rem + 3vw, 5.5rem)' }}>
      <div className="container" style={{ display: 'grid', gap: '2.75rem' }}>
        <div
          className="scroll-reveal"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2.25rem',
            alignItems: 'center'
          }}
        >
          <div>
            <span className="eyebrow">
              <ShieldCheck size={15} aria-hidden="true" />
              Heritage Craftsmanship Meets Digital Optics
            </span>
            <h2 className="section-title" style={{ marginBlockStart: '0.45rem' }}>
              Born at Pure Vision. Styled as DAYNERA.
            </h2>
            <p className="section-lead" style={{ marginBlockStart: '0.75rem' }}>
              Pure Vision brings trusted Madipakkam neighborhood optometry and precision lens dispensing into a modern
              digital flagship. Browse architectural frames in real-time 3D, check fit with live AR, and back every
              online order with real physical store support.
            </p>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                marginBlockStart: '1.25rem',
                display: 'grid',
                gap: '0.55rem',
                fontSize: '0.92rem'
              }}
            >
              {[
                'Zero-distortion Japanese & European high-index lens blanks',
                '3D Try-On + Home Trial Box + Doorstep Optometrist Visits across Chennai',
                'Seamless Madipakkam Store Pickup or Express Insured Courier Delivery'
              ].map((line) => (
                <li key={line} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <CheckCircle size={16} color="var(--pv-jade)" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  style={{
                    padding: '1.25rem',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--pv-pearl)',
                    border: '1px solid var(--pv-border)',
                    boxShadow: 'var(--shadow-soft)'
                  }}
                >
                  <div
                    style={{
                      display: 'inline-grid',
                      placeItems: 'center',
                      inlineSize: '2.5rem',
                      blockSize: '2.5rem',
                      borderRadius: '0.75rem',
                      background: 'var(--pv-jade-tint)',
                      color: 'var(--pv-jade)'
                    }}
                  >
                    <Icon size={19} aria-hidden="true" />
                  </div>
                  <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBlockStart: '0.75rem' }}>{item.title}</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--pv-slate-ink)', marginBlockStart: '0.35rem' }}>
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pure Vision Physical Flagship Store & Hours Card */}
        <div
          id="visit-store"
          className="scroll-reveal"
          style={{
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, #102320 0%, #0b1413 100%)',
            color: 'var(--studio-ink)',
            border: '1px solid var(--studio-border)',
            padding: 'clamp(1.5rem, 1.2rem + 1.5vw, 2.5rem)',
            boxShadow: 'var(--shadow-lifted)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '2rem',
            alignItems: 'center'
          }}
        >
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <span className="eyebrow" style={{ color: 'var(--pv-brass-light)' }}>
                <MapPin size={15} aria-hidden="true" />
                Visit Our Flagship Optical Store
              </span>
              <span
                style={{
                  padding: '0.24rem 0.7rem',
                  borderRadius: '999px',
                  background: storeStatus.isOpen ? 'rgba(27, 107, 95, 0.38)' : 'rgba(184, 139, 74, 0.2)',
                  border: `1px solid ${storeStatus.isOpen ? '#5cd3bc' : 'var(--pv-brass-light)'}`,
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  color: '#f4f0e8'
                }}
              >
                {storeStatus.label}
              </span>
            </div>

            <h3 className="font-display" style={{ fontSize: 'clamp(1.85rem, 1.4rem + 1.4vw, 2.5rem)', lineHeight: 1.08 }}>
              Pure Vision — Madipakkam, Chennai
            </h3>

            <p style={{ fontSize: '0.96rem', color: 'var(--studio-ink-muted)', maxInlineSize: '48ch' }}>
              {PURE_VISION_STORE.addressLine1}
              <br />
              {PURE_VISION_STORE.addressLine2}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBlockStart: '0.25rem' }}>
              <a href={PURE_VISION_STORE.phoneHref} className="btn btn-brass">
                <Phone size={15} aria-hidden="true" />
                Call {PURE_VISION_STORE.phoneDisplay}
              </a>

              <a
                href={PURE_VISION_STORE.mapsHref}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
                style={{ borderColor: 'var(--studio-border)', color: 'var(--studio-ink)' }}
              >
                <ExternalLink size={15} aria-hidden="true" />
                Get Directions
              </a>

              <a
                href={PURE_VISION_STORE.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
                style={{ borderColor: 'var(--studio-border)', color: 'var(--studio-ink)' }}
              >
                <MessageCircle size={15} aria-hidden="true" />
                WhatsApp Store
              </a>
            </div>
          </div>

          <div
            style={{
              padding: '1.25rem 1.4rem',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(255, 253, 249, 0.05)',
              border: '1px solid var(--studio-border)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBlockEnd: '0.85rem', fontWeight: 700, color: 'var(--pv-brass-light)' }}>
              <Clock size={16} aria-hidden="true" />
              <span>Opening Hours</span>
            </div>

            <dl style={{ margin: 0, display: 'grid', gap: '0.45rem', fontSize: '0.86rem' }}>
              {PURE_VISION_STORE.weeklyHours.map((row) => {
                const isToday = row.day === todayName;
                return (
                  <div
                    key={row.day}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      paddingBlock: '0.28rem',
                      paddingInline: isToday ? '0.6rem' : '0',
                      borderRadius: '0.45rem',
                      background: isToday ? 'rgba(212, 175, 122, 0.14)' : 'transparent',
                      color: isToday ? '#fffdf9' : 'var(--studio-ink-muted)',
                      fontWeight: isToday ? 700 : 500
                    }}
                  >
                    <dt>{row.day}{isToday ? ' (Today)' : ''}</dt>
                    <dd className="font-mono" style={{ margin: 0 }}>
                      {row.hours}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
};
