import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  Home,
  PackageCheck,
  ScanFace,
  Sparkles,
  Store
} from 'lucide-react';
import { EYEWEAR_CATALOG } from '../data/catalog';
import { PURE_VISION_STORE } from '../data/storeInfo';
import { BookingDetails, EyewearFrame, FaceShape, UserAccount } from '../types/eyewear';
import { FrameIllustration } from './FrameIllustration';

type ServiceTab = 'eye-exam' | 'face-finder' | 'home-trial' | 'gold-exchange';

interface DigitalServicesHubProps {
  currentUser: UserAccount | null;
  onTryFrameIn3D: (frame: EyewearFrame) => void;
  goldActive: boolean;
  onToggleGold: () => void;
  homeTrialIds: string[];
  onToggleHomeTrial: (frameId: string) => void;
  onClearHomeTrial: () => void;
  savedBookings: BookingDetails[];
  onCreateBooking: (booking: BookingDetails) => void;
}

const FACE_RECOMMENDATIONS: Record<
  FaceShape,
  { summary: string; bestShapes: string; avoidNote: string }
> = {
  Oval: {
    summary: 'Naturally balanced proportions — almost every architectural silhouette suits you effortlessly.',
    bestShapes: 'Geometric, Wayfarer, Aviator, Cat-Eye',
    avoidNote: 'Frames wider than your temple line (>148mm)'
  },
  Round: {
    summary: 'Soft curved cheeks benefit from crisp angles and lifted browlines to add sculptural definition.',
    bestShapes: 'Wayfarer, Geometric, Cat-Eye',
    avoidNote: 'Very small circular wire frames'
  },
  Square: {
    summary: 'Strong jawline & broad forehead pair best with curved rims and lightweight metal bridges.',
    bestShapes: 'Round, Aviator, Rimless',
    avoidNote: 'Heavy boxy rectangular rims'
  },
  Heart: {
    summary: 'Wider brow with tapered chin looks balanced in bottom-softened, low-weight silhouettes.',
    bestShapes: 'Aviator, Round, Rimless, Geometric',
    avoidNote: 'Top-heavy oversized dark browlines'
  },
  Diamond: {
    summary: 'High cheekbones shine with cat-eye lifts, oval curves, and rimless titanium frames.',
    bestShapes: 'Cat-Eye, Round, Rimless, Wayfarer',
    avoidNote: 'Ultra-narrow frames tighter than cheekbone width'
  }
};

export const DigitalServicesHub: React.FC<DigitalServicesHubProps> = ({
  currentUser,
  onTryFrameIn3D,
  goldActive,
  onToggleGold,
  homeTrialIds,
  onToggleHomeTrial,
  onClearHomeTrial,
  savedBookings,
  onCreateBooking
}) => {
  const [activeTab, setActiveTab] = useState<ServiceTab>('eye-exam');

  // Eye Exam Booking Form State
  const [visitMode, setVisitMode] = useState<'Home Eye Check-up' | 'In-Store Pure Vision Visit'>('Home Eye Check-up');
  const [serviceType, setServiceType] = useState('Comprehensive Computerized Refraction & Power Check');
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 86400000);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('10:00 AM – 11:00 AM (Mon–Sat)');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState<BookingDetails | null>(null);

  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.name);
      setPhone((prev) => prev || currentUser.phone);
    }
  }, [currentUser]);

  // Face Shape & Size Analyzer State
  const [selectedFace, setSelectedFace] = useState<FaceShape>('Oval');
  const [bridgeFit, setBridgeFit] = useState<'Low / Standard' | 'High Bridge'>('Low / Standard');
  const [widthPref, setWidthPref] = useState<'Narrow (S)' | 'Medium (M)' | 'Wide (L)'>('Medium (M)');

  // Home Trial Confirmation
  const [homeTrialBooked, setHomeTrialBooked] = useState(false);

  // Exchange Estimator
  const [exchangeCondition, setExchangeCondition] = useState<'usable' | 'scratched' | 'metal-only'>('usable');

  const recommendedFrames = useMemo(() => {
    return EYEWEAR_CATALOG.filter(
      (f) => f.recommendedFaces.includes(selectedFace) || f.dimensions.sizeLabel === widthPref
    ).slice(0, 4);
  }, [selectedFace, widthPref]);

  const homeTrialFrames = useMemo(
    () => EYEWEAR_CATALOG.filter((f) => homeTrialIds.includes(f.id)),
    [homeTrialIds]
  );

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) return;
    const newBooking: BookingDetails = {
      id: `PV-${Math.floor(100000 + Math.random() * 900000)}`,
      mode: visitMode,
      service: serviceType,
      date,
      timeSlot,
      customerName: customerName.trim(),
      phone: phone.trim(),
      pincode: pincode.trim() || PURE_VISION_STORE.pincode,
      address: address.trim() || PURE_VISION_STORE.fullAddress
    };
    onCreateBooking(newBooking);
    setBookingConfirmed(newBooking);
  };

  const exchangeCredit = exchangeCondition === 'usable' ? 1000 : exchangeCondition === 'scratched' ? 700 : 500;

  return (
    <section id="digital-services" className="services-section">
      <div className="container">
        <div className="scroll-reveal">
          <span className="eyebrow">
            <Sparkles size={15} aria-hidden="true" />
            Pure Vision Digital Optical Ecosystem
          </span>
          <h2 className="section-title" style={{ marginBlockStart: '0.45rem' }}>
            Every Modern Optical Service, Unified
          </h2>
          <p className="section-lead" style={{ marginBlockStart: '0.6rem' }}>
            From doorstep optometrist eye check-ups and 3-frame Home Trial boxes to AI-guided face sizing and
            Pure Vision Gold BOGO benefits — everything you love from Lenskart &amp; Specsmakers, tailored with
            personal neighborhood optical care.
          </p>
        </div>

        {/* Accessible Tablist */}
        <div className="tablist" role="tablist" aria-label="Pure Vision Digital Services" style={{ marginBlockStart: '1.75rem' }}>
          <button
            type="button"
            role="tab"
            className="tab-btn"
            aria-selected={activeTab === 'eye-exam'}
            onClick={() => setActiveTab('eye-exam')}
          >
            <CalendarCheck size={16} aria-hidden="true" />
            Home &amp; Store Eye Exam
          </button>
          <button
            type="button"
            role="tab"
            className="tab-btn"
            aria-selected={activeTab === 'face-finder'}
            onClick={() => setActiveTab('face-finder')}
          >
            <ScanFace size={16} aria-hidden="true" />
            Face Shape &amp; Size Finder
          </button>
          <button
            type="button"
            role="tab"
            className="tab-btn"
            aria-selected={activeTab === 'home-trial'}
            onClick={() => setActiveTab('home-trial')}
          >
            <PackageCheck size={16} aria-hidden="true" />
            Try @ Home Box ({homeTrialIds.length}/3)
          </button>
          <button
            type="button"
            role="tab"
            className="tab-btn"
            aria-selected={activeTab === 'gold-exchange'}
            onClick={() => setActiveTab('gold-exchange')}
          >
            <Award size={16} aria-hidden="true" />
            Gold BOGO &amp; Exchange
          </button>
        </div>

        {/* Tab Panel 1: Eye Check-up Booking */}
        {activeTab === 'eye-exam' && (
          <div role="tabpanel" className="service-panel">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
              <div>
                <h3 className="font-display" style={{ fontSize: '1.9rem', lineHeight: 1.15 }}>
                  Book a Certified Pure Vision Optometrist
                </h3>
                <p style={{ color: 'var(--pv-slate-ink)', marginBlockStart: '0.5rem', fontSize: '0.94rem' }}>
                  Choose a sterilized doorstep Home Eye Check-up with portable autorefractometer &amp; trial frame kit,
                  or reserve a priority slot at Pure Vision Optical Studio.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBlockStart: '1.25rem' }}>
                  <button
                    type="button"
                    onClick={() => setVisitMode('Home Eye Check-up')}
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      border:
                        visitMode === 'Home Eye Check-up'
                          ? '2px solid var(--pv-jade)'
                          : '1px solid var(--pv-border-strong)',
                      background:
                        visitMode === 'Home Eye Check-up' ? 'var(--pv-jade-tint)' : 'var(--pv-ivory)',
                      textAlign: 'start',
                      cursor: 'pointer'
                    }}
                  >
                    <Home size={20} color="var(--pv-jade)" aria-hidden="true" />
                    <div style={{ fontWeight: 700, marginBlockStart: '0.45rem', fontSize: '0.92rem' }}>
                      Home Eye Check-up
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)' }}>
                      ₹99 visit fee (100% adjusted on order)
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVisitMode('In-Store Pure Vision Visit')}
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      border:
                        visitMode === 'In-Store Pure Vision Visit'
                          ? '2px solid var(--pv-jade)'
                          : '1px solid var(--pv-border-strong)',
                      background:
                        visitMode === 'In-Store Pure Vision Visit' ? 'var(--pv-jade-tint)' : 'var(--pv-ivory)',
                      textAlign: 'start',
                      cursor: 'pointer'
                    }}
                  >
                    <Store size={20} color="var(--pv-jade)" aria-hidden="true" />
                    <div style={{ fontWeight: 700, marginBlockStart: '0.45rem', fontSize: '0.92rem' }}>
                      Pure Vision Studio
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)' }}>
                      Complimentary 12-Step Digital Eye Exam
                    </div>
                  </button>
                </div>

                {savedBookings.length > 0 && (
                  <div
                    style={{
                      marginBlockStart: '1.25rem',
                      padding: '0.95rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--pv-sage-mist)',
                      border: '1px solid var(--pv-border)'
                    }}
                  >
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--pv-jade)' }}>
                      Your Upcoming Appointments ({savedBookings.length})
                    </div>
                    {savedBookings.slice(0, 2).map((b) => (
                      <div key={b.id} style={{ fontSize: '0.84rem', marginBlockStart: '0.4rem' }}>
                        <strong className="font-mono">{b.id}</strong> — {b.mode} on {b.date} ({b.timeSlot})
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={handleBookingSubmit} style={{ display: 'grid', gap: '0.9rem' }}>
                <label className="field-label">
                  Optical Service
                  <select
                    className="field-select"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                  >
                    <option>Comprehensive Computerized Refraction &amp; Power Check</option>
                    <option>Progressive &amp; Bifocal Digital Precision Fitting</option>
                    <option>Contact Lens Trial &amp; Corneal Assessment</option>
                    <option>Kids Myopia Screening &amp; Blue-Cut Consultation</option>
                  </select>
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                  <label className="field-label">
                    Preferred Date
                    <input
                      type="date"
                      className="field-input"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </label>
                  <label className="field-label">
                    Time Slot
                    <select className="field-select" value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                      <option>10:00 AM – 11:00 AM (Mon–Sat)</option>
                      <option>11:30 AM – 12:30 PM (Mon–Sat)</option>
                      <option>04:30 PM – 05:30 PM (All Days)</option>
                      <option>07:00 PM – 08:30 PM (All Days)</option>
                    </select>
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                  <label className="field-label">
                    Full Name
                    <input
                      type="text"
                      className="field-input"
                      placeholder="e.g. Aarav Nair"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                    />
                  </label>
                  <label className="field-label">
                    Mobile Number
                    <input
                      type="tel"
                      className="field-input"
                      placeholder="+91 98XXX XXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </label>
                </div>

                {visitMode === 'Home Eye Check-up' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '0.45fr 1fr', gap: '0.8rem' }}>
                    <label className="field-label">
                      Pincode
                      <input
                        type="text"
                        className="field-input"
                        placeholder={PURE_VISION_STORE.pincode}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                      />
                    </label>
                    <label className="field-label">
                      Home / Office Address
                      <input
                        type="text"
                        className="field-input"
                        placeholder="Madipakkam, Velachery, Adambakkam..."
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                      />
                    </label>
                  </div>
                )}

                <button type="submit" className="btn btn-primary" style={{ marginBlockStart: '0.35rem' }}>
                  <CalendarCheck size={17} aria-hidden="true" />
                  Confirm {visitMode}
                </button>

                {bookingConfirmed && (
                  <div
                    role="status"
                    style={{
                      display: 'flex',
                      gap: '0.65rem',
                      alignItems: 'flex-start',
                      padding: '0.9rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--pv-jade-tint)',
                      border: '1px solid var(--pv-jade)'
                    }}
                  >
                    <CheckCircle2 size={20} color="var(--pv-jade)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div style={{ fontSize: '0.86rem' }}>
                      <strong>Appointment Confirmed ({bookingConfirmed.id})</strong>
                      <div>
                        {bookingConfirmed.mode} for {bookingConfirmed.customerName} on {bookingConfirmed.date} at{' '}
                        {bookingConfirmed.timeSlot}. Our Pure Vision optometrist will confirm via WhatsApp/SMS.
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        )}

        {/* Tab Panel 2: Face Shape & Size Analyzer */}
        {activeTab === 'face-finder' && (
          <div role="tabpanel" className="service-panel">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '2rem' }}>
              <div style={{ display: 'grid', gap: '1.1rem', alignContent: 'start' }}>
                <h3 className="font-display" style={{ fontSize: '1.9rem', lineHeight: 1.15 }}>
                  Precision Frame Size &amp; Face Silhouette Match
                </h3>

                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBlockEnd: '0.45rem' }}>
                    1. Select Your Face Shape
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {(Object.keys(FACE_RECOMMENDATIONS) as FaceShape[]).map((fs) => (
                      <button
                        key={fs}
                        type="button"
                        className={selectedFace === fs ? 'btn btn-primary' : 'btn btn-outline'}
                        style={{ minBlockSize: '2.25rem', paddingInline: '0.95rem', fontSize: '0.82rem' }}
                        onClick={() => setSelectedFace(fs)}
                      >
                        {fs}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBlockEnd: '0.45rem' }}>
                    2. Frame Width Preference
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {(['Narrow (S)', 'Medium (M)', 'Wide (L)'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        className={widthPref === sz ? 'btn btn-primary' : 'btn btn-outline'}
                        style={{ minBlockSize: '2.25rem', paddingInline: '0.95rem', fontSize: '0.82rem' }}
                        onClick={() => setWidthPref(sz)}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBlockEnd: '0.45rem' }}>
                    3. Nose Bridge Profile
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {(['Low / Standard', 'High Bridge'] as const).map((br) => (
                      <button
                        key={br}
                        type="button"
                        className={bridgeFit === br ? 'btn btn-primary' : 'btn btn-outline'}
                        style={{ minBlockSize: '2.25rem', paddingInline: '0.95rem', fontSize: '0.82rem' }}
                        onClick={() => setBridgeFit(br)}
                      >
                        {br}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    padding: '1rem 1.15rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--pv-sage-mist)',
                    border: '1px solid var(--pv-border)'
                  }}
                >
                  <div style={{ fontWeight: 700, color: 'var(--pv-jade)', fontSize: '0.92rem' }}>
                    Optical Recommendation for {selectedFace} • {widthPref}
                  </div>
                  <p style={{ fontSize: '0.85rem', marginBlockStart: '0.35rem', color: 'var(--pv-obsidian-soft)' }}>
                    {FACE_RECOMMENDATIONS[selectedFace].summary}
                  </p>
                  <div style={{ fontSize: '0.8rem', marginBlockStart: '0.5rem' }}>
                    <strong>Best Shapes:</strong> {FACE_RECOMMENDATIONS[selectedFace].bestShapes}
                  </div>
                  <div style={{ fontSize: '0.8rem', marginBlockStart: '0.25rem', color: 'var(--pv-slate-ink)' }}>
                    <strong>Suggested Width:</strong>{' '}
                    {widthPref === 'Narrow (S)' ? '124–134mm' : widthPref === 'Medium (M)' ? '135–141mm' : '142–148mm'} •{' '}
                    {bridgeFit === 'Low / Standard' ? 'Adjustable silicone nose pads recommended' : 'Keyhole acetate bridge fits effortlessly'}
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBlockEnd: '0.75rem' }}>
                  Curated Matches for You
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.9rem' }}>
                  {recommendedFrames.map((frame) => (
                    <div
                      key={frame.id}
                      style={{
                        padding: '0.9rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--pv-border)',
                        background: 'var(--pv-ivory)',
                        display: 'grid',
                        gap: '0.55rem'
                      }}
                    >
                      <div style={{ blockSize: '72px', display: 'grid', placeItems: 'center' }}>
                        <FrameIllustration
                          shape={frame.shape}
                          colorway={frame.colorways[0]}
                          tintId={frame.colorways[0].defaultTint}
                        />
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{frame.name}</div>
                      <div className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--pv-slate-ink)' }}>
                        {frame.dimensions.totalWidth}mm • {frame.dimensions.sizeLabel}
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ minBlockSize: '2.15rem', fontSize: '0.8rem' }}
                        onClick={() => onTryFrameIn3D(frame)}
                      >
                        Try in 3D Studio
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Panel 3: Try @ Home Box */}
        {activeTab === 'home-trial' && (
          <div role="tabpanel" className="service-panel">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <div>
                <h3 className="font-display" style={{ fontSize: '1.9rem', lineHeight: 1.15 }}>
                  DAYNERA Home Trial Box (Up to 3 Frames Free)
                </h3>
                <p style={{ color: 'var(--pv-slate-ink)', fontSize: '0.92rem', marginBlockStart: '0.35rem' }}>
                  Pick up to 3 frames below or from the catalog. Pure Vision delivers them to your doorstep for 5 days
                  with zero obligation.
                </p>
              </div>
              {homeTrialIds.length > 0 && (
                <button type="button" className="btn btn-outline" onClick={onClearHomeTrial}>
                  Clear Box
                </button>
              )}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                gap: '1rem',
                marginBlockStart: '1.25rem'
              }}
            >
              {EYEWEAR_CATALOG.slice(0, 6).map((frame) => {
                const inBox = homeTrialIds.includes(frame.id);
                const disabled = !inBox && homeTrialIds.length >= 3;
                return (
                  <div
                    key={frame.id}
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      border: inBox ? '2px solid var(--pv-jade)' : '1px solid var(--pv-border)',
                      background: inBox ? 'var(--pv-jade-tint)' : 'var(--pv-ivory)',
                      display: 'grid',
                      gap: '0.55rem'
                    }}
                  >
                    <div style={{ blockSize: '68px', display: 'grid', placeItems: 'center' }}>
                      <FrameIllustration
                        shape={frame.shape}
                        colorway={frame.colorways[0]}
                        tintId={frame.colorways[0].defaultTint}
                      />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{frame.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)' }}>{frame.collection}</div>
                    <button
                      type="button"
                      disabled={disabled}
                      className={inBox ? 'btn btn-primary' : 'btn btn-outline'}
                      style={{ minBlockSize: '2.25rem', fontSize: '0.8rem' }}
                      onClick={() => {
                        setHomeTrialBooked(false);
                        onToggleHomeTrial(frame.id);
                      }}
                    >
                      {inBox ? 'Selected in Trial Box' : disabled ? 'Box Full (3/3)' : 'Add to Trial Box'}
                    </button>
                  </div>
                );
              })}
            </div>

            {homeTrialFrames.length > 0 && (
              <div
                style={{
                  marginBlockStart: '1.35rem',
                  padding: '1rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--pv-sage-mist)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem'
                }}
              >
                <div>
                  <strong>Selected for Trial ({homeTrialFrames.length}/3):</strong>{' '}
                  <span>{homeTrialFrames.map((f) => f.name).join(' • ')}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setHomeTrialBooked(true)}
                >
                  <PackageCheck size={16} aria-hidden="true" />
                  Dispatch Free Trial Box
                </button>
              </div>
            )}

            {homeTrialBooked && (
              <div
                role="status"
                style={{
                  marginBlockStart: '1rem',
                  padding: '0.95rem 1.1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--pv-jade-tint)',
                  border: '1px solid var(--pv-jade)',
                  fontSize: '0.88rem'
                }}
              >
                <strong>Home Trial Box Scheduled!</strong> Our Pure Vision courier will contact you within 2 hours to
                confirm your 5-day trial delivery slot.
              </div>
            )}
          </div>
        )}

        {/* Tab Panel 4: Pure Vision Gold & Exchange */}
        {activeTab === 'gold-exchange' && (
          <div role="tabpanel" className="service-panel">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.5rem' }}>
              <div
                style={{
                  padding: '1.5rem',
                  borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, #102420 0%, #0a1412 100%)',
                  color: '#f4f0e8',
                  display: 'grid',
                  gap: '0.85rem'
                }}
              >
                <span className="eyebrow" style={{ color: 'var(--pv-brass-light)' }}>
                  <Award size={15} aria-hidden="true" />
                  Pure Vision Gold Membership
                </span>
                <h3 className="font-display" style={{ fontSize: '2rem', lineHeight: 1.1 }}>
                  Buy 1 Get 1 Free Across All Daynera Frames
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#c5cfcc' }}>
                  Add Pure Vision Gold (₹600/year) to unlock instant Buy 1 Get 1 Free on every second pair in your bag,
                  plus unlimited ultrasonic frame spa &amp; nose-pad replacements at Pure Vision.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBlockStart: '0.25rem' }}>
                  <button type="button" className="btn btn-brass" onClick={onToggleGold}>
                    {goldActive ? 'Gold BOGO Active in Bag ✓' : 'Activate Gold Pass (₹600/yr)'}
                  </button>
                </div>
              </div>

              <div
                style={{
                  padding: '1.5rem',
                  borderRadius: 'var(--radius-lg)',
                  background: 'var(--pv-ivory)',
                  border: '1px solid var(--pv-border)',
                  display: 'grid',
                  gap: '0.85rem'
                }}
              >
                <span className="eyebrow">Instant Frame Upgrade Credit</span>
                <h3 className="font-display" style={{ fontSize: '1.85rem', lineHeight: 1.1 }}>
                  Trade-In Your Old Eyeglasses
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--pv-slate-ink)' }}>
                  Hand over any old prescription frame during home check-up or in-store pickup. We refurbish usable
                  frames for community vision drives.
                </p>

                <label className="field-label">
                  Old Frame Condition
                  <select
                    className="field-select"
                    value={exchangeCondition}
                    onChange={(e) => setExchangeCondition(e.target.value as 'usable' | 'scratched' | 'metal-only')}
                  >
                    <option value="usable">Intact Frame (Acetate or Titanium)</option>
                    <option value="scratched">Worn Hinges / Scratched Coating</option>
                    <option value="metal-only">Broken / Spare Parts Only</option>
                  </select>
                </label>

                <div
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--pv-jade-tint)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>Estimated Pure Vision Credit</span>
                  <strong className="font-mono" style={{ fontSize: '1.15rem', color: 'var(--pv-jade)' }}>
                    ₹{exchangeCredit} OFF
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
