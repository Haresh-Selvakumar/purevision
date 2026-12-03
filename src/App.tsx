import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  Cuboid,
  Eye,
  Glasses,
  Heart,
  Menu,
  Pause,
  Play,
  Rotate3d,
  ShoppingBag,
  Sparkles,
  User,
  X
} from 'lucide-react';
import { EYEWEAR_CATALOG } from './data/catalog';
import { PURE_VISION_STORE } from './data/storeInfo';
import {
  BookingDetails,
  CartItem,
  EyewearFrame,
  FrameColorway,
  LensPackage,
  LensTintId,
  PrescriptionData,
  UserAccount
} from './types/eyewear';
import { ThreeGlassesCanvas } from './components/ThreeGlassesCanvas';
import { VirtualTryOnStudio } from './components/VirtualTryOnStudio';
import { CatalogSection } from './components/CatalogSection';
import { DigitalServicesHub } from './components/DigitalServicesHub';
import { StoreStory } from './components/StoreStory';
import { PrescriptionModal } from './components/PrescriptionModal';
import { CompareModal } from './components/CompareModal';
import { CartDrawerDialog } from './components/CartDrawerDialog';
import { AuthPortalModal } from './components/AuthPortalModal';

const TICKER_ITEMS = [
  'DAYNERA BY PURE VISION — 5, Bazaar Main Rd, Madipakkam, Chennai 600091',
  `Store Hours: ${PURE_VISION_STORE.hoursSummary} • Call ${PURE_VISION_STORE.phoneDisplay}`,
  'Live 3D & Camera AR Virtual Try-On Now Live',
  'Home Eye Check-up by Certified Pure Vision Optometrists',
  'Pure Vision Gold: Buy 1 Get 1 Free • 3-Frame Try @ Home Box'
];

export function App() {
  const [heroFrame, setHeroFrame] = useState<EyewearFrame>(EYEWEAR_CATALOG[0]);
  const [heroColorway, setHeroColorway] = useState<FrameColorway>(EYEWEAR_CATALOG[0].colorways[0]);
  const [heroFolded, setHeroFolded] = useState(false);

  const [studioFrame, setStudioFrame] = useState<EyewearFrame>(EYEWEAR_CATALOG[0]);
  const [studioColorway, setStudioColorway] = useState<FrameColorway>(EYEWEAR_CATALOG[0].colorways[0]);
  const [studioTint, setStudioTint] = useState<LensTintId>(EYEWEAR_CATALOG[0].colorways[0].defaultTint);

  const [tickerPlaying, setTickerPlaying] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persisted Optical State
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('daynera_wishlist') ?? '[]');
    } catch {
      return [];
    }
  });
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [homeTrialIds, setHomeTrialIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('daynera_hometrial') ?? '[]');
    } catch {
      return [];
    }
  });
  const [goldActive, setGoldActive] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('daynera_cart') ?? '[]');
    } catch {
      return [];
    }
  });
  const [savedPrescription, setSavedPrescription] = useState<PrescriptionData | null>(() => {
    try {
      const raw = localStorage.getItem('daynera_rx');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [savedBookings, setSavedBookings] = useState<BookingDetails[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('daynera_bookings') ?? '[]');
    } catch {
      return [];
    }
  });

  // Modals
  const [rxModalTarget, setRxModalTarget] = useState<{
    frame: EyewearFrame;
    colorway: FrameColorway;
    tint: LensTintId;
  } | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const raw = localStorage.getItem('daynera_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  // Sync localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('daynera_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('daynera_user');
    }
  }, [currentUser]);
  useEffect(() => {
    localStorage.setItem('daynera_wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);
  useEffect(() => {
    localStorage.setItem('daynera_hometrial', JSON.stringify(homeTrialIds));
  }, [homeTrialIds]);
  useEffect(() => {
    localStorage.setItem('daynera_cart', JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem('daynera_bookings', JSON.stringify(savedBookings));
  }, [savedBookings]);

  // Header scroll state
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll progress bar fallback for browsers without animation-timeline: scroll()
  useEffect(() => {
    if (
      CSS.supports('animation-timeline', 'scroll()') ||
      !window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      return;
    }

    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  // Scroll-reveal fallback for browsers without CSS view-timeline support
  useEffect(() => {
    if (
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)') ||
      !window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );

    document.querySelectorAll('.scroll-reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectStudioFrame = (frame: EyewearFrame, cw?: FrameColorway, tint?: LensTintId) => {
    const nextCw = cw ?? frame.colorways[0];
    setStudioFrame(frame);
    setStudioColorway(nextCw);
    setStudioTint(tint ?? nextCw.defaultTint);
    scrollToSection('try-on-studio');
  };

  const handleToggleWishlist = (id: string) => {
    setWishlistIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleToggleHomeTrial = (id: string) => {
    setHomeTrialIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const handleAddToBag = (payload: {
    frame: EyewearFrame;
    colorway: FrameColorway;
    lensPackage: LensPackage;
    lensTint: LensTintId;
    prescription?: PrescriptionData;
  }) => {
    if (payload.prescription) {
      setSavedPrescription(payload.prescription);
      localStorage.setItem('daynera_rx', JSON.stringify(payload.prescription));
    }
    const item: CartItem = {
      cartId: `${payload.frame.id}-${payload.colorway.id}-${payload.lensPackage.id}-${Date.now()}`,
      frame: payload.frame,
      colorway: payload.colorway,
      lensPackage: payload.lensPackage,
      lensTint: payload.lensTint,
      prescription: payload.prescription,
      quantity: 1
    };
    setCart((prev) => [...prev, item]);
    setCartOpen(true);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div>
      <aside className="prototype-notice" aria-label="Prototype status">
        <strong>Interactive design preview.</strong> Products, prices, accounts, bookings and orders are demonstrations.
        No payment or service request is submitted. Use sample details only; do not enter real passwords or prescriptions.
      </aside>
      {/* Top Champagne Brass Scroll Progress Hairline */}
      <div id="scroll-progress" className="scroll-progress-bar" aria-hidden="true" />

      {/* Accessible Announcement Ticker with Pause Control (WCAG 2.2.2) */}
      <div className="ticker-bar" aria-label="Store announcements">
        <div className="ticker-viewport">
          <div className={`ticker-track ${tickerPlaying ? 'is-playing' : ''}`}>
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((text, idx) => (
              <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
                <Sparkles size={12} color="#d4af7a" aria-hidden="true" />
                {text}
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          className="ticker-pause-btn"
          aria-label={tickerPlaying ? 'Pause announcement ticker' : 'Play announcement ticker'}
          onClick={() => setTickerPlaying((p) => !p)}
        >
          {tickerPlaying ? <Pause size={11} aria-hidden="true" /> : <Play size={11} aria-hidden="true" />}
          {tickerPlaying ? 'Pause' : 'Play'}
        </button>
      </div>

      {/* Sticky Glass Navigation */}
      <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
        <div className="container header-inner">
          <a href="#top" className="brand-mark">
            <span className="brand-emblem" aria-hidden="true">
              <Glasses size={21} />
            </span>
            <span className="brand-text">
              <span className="brand-title">DAYNERA</span>
              <span className="brand-sub">BY PURE VISION</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Main navigation">
            <a className="nav-link" href="#collection">
              Collection
            </a>
            <a className="nav-link" href="#try-on-studio">
              3D Try-On Studio
            </a>
            <a className="nav-link" href="#digital-services">
              Eye Exam &amp; Services
            </a>
            <a className="nav-link" href="#atelier-story">
              Pure Vision Lab
            </a>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className={currentUser ? 'btn btn-primary' : 'btn btn-outline'}
              style={{ minBlockSize: '2.45rem', paddingInline: '0.95rem', fontSize: '0.84rem' }}
              onClick={() => setAuthOpen(true)}
            >
              <User size={15} aria-hidden="true" />
              <span className="hide-xs">{currentUser ? currentUser.name.split(' ')[0] : 'Sign In'}</span>
            </button>

            <button
              type="button"
              className="btn btn-outline"
              style={{ minBlockSize: '2.45rem', paddingInline: '0.95rem', fontSize: '0.84rem' }}
              onClick={() => scrollToSection('digital-services')}
            >
              <CalendarCheck size={15} aria-hidden="true" />
              <span className="hide-xs">Book Eye Test</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label={`Wishlist (${wishlistIds.length} saved)`}
              onClick={() => scrollToSection('collection')}
            >
              <Heart size={17} aria-hidden="true" />
              {wishlistIds.length > 0 && <span className="badge-count">{wishlistIds.length}</span>}
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label={`Open optical bag (${cartCount} items)`}
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={17} aria-hidden="true" />
              {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
            </button>

            <button
              type="button"
              className="icon-btn show-mobile-only"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            style={{
              padding: '0.85rem 1.25rem 1.25rem',
              borderTop: '1px solid var(--pv-border)',
              background: 'var(--pv-pearl)',
              display: 'grid',
              gap: '0.45rem'
            }}
          >
            <a className="nav-link" href="#collection" onClick={() => setMobileMenuOpen(false)}>
              Eyewear Collection
            </a>
            <a className="nav-link" href="#try-on-studio" onClick={() => setMobileMenuOpen(false)}>
              3D Virtual Try-On Studio
            </a>
            <a className="nav-link" href="#digital-services" onClick={() => setMobileMenuOpen(false)}>
              Home Eye Check-up &amp; Digital Services
            </a>
            <a className="nav-link" href="#atelier-story" onClick={() => setMobileMenuOpen(false)}>
              Pure Vision Heritage
            </a>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginBlockStart: '0.35rem' }}
              onClick={() => {
                setMobileMenuOpen(false);
                setAuthOpen(true);
              }}
            >
              <User size={15} aria-hidden="true" />
              {currentUser ? `Member Portal (${currentUser.name.split(' ')[0]})` : 'Sign In / Member Portal'}
            </button>
          </div>
        )}
      </header>

      <main id="top">
        {/* Editorial Hero with Live 3D Rotating Spectacles */}
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-stagger">
              <span className="eyebrow">
                <Sparkles size={15} aria-hidden="true" />
                Pure Vision Optical Atelier • Est. Flagship Digital Store
              </span>
              <h1 className="hero-headline" style={{ marginBlockStart: '0.75rem' }}>
                Precision Vision. <em>Sculpted</em> in 3D.
              </h1>
              <p className="section-lead" style={{ marginBlockStart: '1.1rem' }}>
                Discover <strong>DAYNERA BY PURE VISION</strong> — architectural frames crafted in Japanese titanium and
                Italian acetate, paired with real-time 3D Virtual Try-On, digital lens fitting, and doorstep Pure
                Vision optometrist visits.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBlockStart: '1.65rem' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => scrollToSection('try-on-studio')}
                >
                  <Cuboid size={17} aria-hidden="true" />
                  Launch 3D Try-On Studio
                  <ArrowRight size={16} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => scrollToSection('collection')}
                >
                  Explore Collection
                </button>
              </div>

              <div className="hero-stats-grid">
                <div className="stat-pill">
                  <div className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--pv-jade)' }}>
                    360° AR
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)' }}>
                    Bust, Webcam &amp; Photo Try-On
                  </div>
                </div>
                <div className="stat-pill">
                  <div className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--pv-jade)' }}>
                    3 Pairs
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)' }}>
                    Free 5-Day Home Trial Box
                  </div>
                </div>
                <div className="stat-pill">
                  <div className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--pv-jade)' }}>
                    ₹99
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--pv-slate-ink)' }}>
                    Doorstep Eye Test (Refundable)
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive 3D Hero Stage */}
            <div className="hero-stage studio-dark">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.75rem', gap: '0.5rem' }}>
                <div>
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--pv-brass-light)', letterSpacing: '0.1em' }}>
                    INTERACTIVE 3D SHOWCASE • DRAG TO ORBIT
                  </div>
                  <div className="font-display" style={{ fontSize: '1.45rem', lineHeight: 1.1 }}>
                    {heroFrame.name} — {heroColorway.name}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ minBlockSize: '2.1rem', paddingInline: '0.8rem', fontSize: '0.78rem' }}
                  onClick={() => setHeroFolded((f) => !f)}
                >
                  <Rotate3d size={14} aria-hidden="true" />
                  {heroFolded ? 'Unfold' : 'Fold Temples'}
                </button>
              </div>

              <div className="hero-canvas-wrap">
                <ThreeGlassesCanvas
                  frame={heroFrame}
                  colorway={heroColorway}
                  tintId={heroColorway.defaultTint}
                  foldProgress={heroFolded ? 0.92 : 0}
                  autoRotate
                  className="w-full h-full"
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.85rem',
                  marginBlockStart: '0.9rem'
                }}
              >
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {EYEWEAR_CATALOG.slice(0, 4).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setHeroFrame(f);
                        setHeroColorway(f.colorways[0]);
                      }}
                      style={{
                        padding: '0.32rem 0.72rem',
                        borderRadius: '999px',
                        border:
                          heroFrame.id === f.id
                            ? '1px solid var(--pv-brass-light)'
                            : '1px solid var(--studio-border)',
                        background: heroFrame.id === f.id ? 'var(--pv-brass-light)' : 'transparent',
                        color: heroFrame.id === f.id ? '#111615' : 'var(--studio-ink)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {heroFrame.colorways.map((cw) => (
                    <button
                      key={cw.id}
                      type="button"
                      className="swatch-btn"
                      aria-label={`Preview ${heroFrame.name} in ${cw.name}`}
                      aria-pressed={cw.id === heroColorway.id}
                      style={{ background: cw.swatchGradient }}
                      onClick={() => setHeroColorway(cw)}
                    />
                  ))}
                  <button
                    type="button"
                    className="btn btn-brass"
                    style={{ minBlockSize: '2.15rem', paddingInline: '0.9rem', fontSize: '0.78rem', marginInlineStart: '0.35rem' }}
                    onClick={() => handleSelectStudioFrame(heroFrame, heroColorway, heroColorway.defaultTint)}
                  >
                    <Eye size={14} aria-hidden="true" />
                    Try On Me
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Curated Catalog */}
        <CatalogSection
          wishlistIds={wishlistIds}
          compareIds={compareIds}
          homeTrialIds={homeTrialIds}
          onToggleWishlist={handleToggleWishlist}
          onToggleCompare={handleToggleCompare}
          onToggleHomeTrial={handleToggleHomeTrial}
          onOpenCompare={() => setCompareOpen(true)}
          onTryIn3D={(frame, cw, tint) => handleSelectStudioFrame(frame, cw, tint)}
          onConfigureLenses={(frame, cw, tint) => setRxModalTarget({ frame, colorway: cw, tint })}
        />

        {/* Real-Time 3D Virtual Try-On Studio */}
        <VirtualTryOnStudio
          activeFrame={studioFrame}
          activeColorway={studioColorway}
          activeTint={studioTint}
          onSelectFrame={(frame) => {
            setStudioFrame(frame);
            setStudioColorway(frame.colorways[0]);
            setStudioTint(frame.colorways[0].defaultTint);
          }}
          onSelectColorway={(cw) => setStudioColorway(cw)}
          onSelectTint={(t) => setStudioTint(t)}
          onOpenPrescriptionModal={(frame, colorway, tint) => setRxModalTarget({ frame, colorway, tint })}
        />

        {/* Digital Services Hub (Lenskart + Specsmakers Provisions) */}
        <DigitalServicesHub
          currentUser={currentUser}
          onTryFrameIn3D={(frame) => handleSelectStudioFrame(frame)}
          goldActive={goldActive}
          onToggleGold={() => setGoldActive((g) => !g)}
          homeTrialIds={homeTrialIds}
          onToggleHomeTrial={handleToggleHomeTrial}
          onClearHomeTrial={() => setHomeTrialIds([])}
          savedBookings={savedBookings}
          onCreateBooking={(booking) => setSavedBookings((prev) => [booking, ...prev])}
        />

        {/* Heritage & Optical Lab Story */}
        <StoreStory />
      </main>

      {/* Footer */}
      <footer
        style={{
          background: 'var(--pv-obsidian)',
          color: 'var(--studio-ink)',
          paddingBlock: '3.25rem 2rem',
          borderBlockStart: '1px solid var(--studio-border)'
        }}
      >
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem' }}>
          <div>
            <div className="font-display" style={{ fontSize: '1.85rem', fontWeight: 700, letterSpacing: '0.08em' }}>
              DAYNERA
            </div>
            <div style={{ fontSize: '0.72rem', letterSpacing: '0.2em', color: 'var(--pv-brass-light)', fontWeight: 600 }}>
              BY PURE VISION
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--studio-ink-muted)', marginBlockStart: '0.75rem' }}>
              Architectural eyewear, precision optical glazing, 3D Virtual Try-On, and certified home eye care powered
              by Pure Vision Opticals.
            </p>
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBlockEnd: '0.65rem', color: 'var(--pv-brass-light)' }}>Digital Services</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.4rem', fontSize: '0.86rem', color: 'var(--studio-ink-muted)' }}>
              <li><a href="#try-on-studio">3D &amp; Live Camera AR Try-On</a></li>
              <li><a href="#digital-services">Home Eye Check-up Booking</a></li>
              <li><a href="#digital-services">3-Frame Free Home Trial Box</a></li>
              <li><a href="#digital-services">Face Shape &amp; PD Fit Finder</a></li>
            </ul>
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBlockEnd: '0.65rem', color: 'var(--pv-brass-light)' }}>Madipakkam Store &amp; Hours</div>
            <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.84rem', color: 'var(--studio-ink-muted)' }}>
              <p>{PURE_VISION_STORE.fullAddress}</p>
              <p>
                Phone:{' '}
                <a href={PURE_VISION_STORE.phoneHref} style={{ color: 'var(--pv-brass-light)', fontWeight: 600 }}>
                  {PURE_VISION_STORE.phoneDisplay}
                </a>
              </p>
              <p className="font-mono" style={{ fontSize: '0.78rem' }}>
                Mon–Sat: 9:30 AM – 9:30 PM
                <br />
                Sunday: 4:00 PM – 9:30 PM
              </p>
              <a
                href={PURE_VISION_STORE.mapsHref}
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--pv-brass-light)', fontWeight: 600, textDecoration: 'underline' }}
              >
                Open in Google Maps →
              </a>
            </div>
          </div>
        </div>

        <div
          className="container"
          style={{
            marginBlockStart: '2.25rem',
            paddingBlockStart: '1.25rem',
            borderBlockStart: '1px solid var(--studio-border)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontSize: '0.8rem',
            color: 'var(--studio-ink-muted)'
          }}
        >
          <span>© {new Date().getFullYear()} DAYNERA BY PURE VISION. All rights reserved.</span>
          <span className="font-mono">WebGL 3D Try-On • PWA Ready • Digital Optical Lab</span>
        </div>
      </footer>

      {/* Native Top-Layer Dialogs */}
      <PrescriptionModal
        isOpen={Boolean(rxModalTarget)}
        frame={rxModalTarget?.frame ?? null}
        colorway={rxModalTarget?.colorway ?? null}
        initialTint={rxModalTarget?.tint ?? 'clear-ar'}
        savedPrescription={savedPrescription}
        onClose={() => setRxModalTarget(null)}
        onAddToBag={handleAddToBag}
      />

      <CompareModal
        isOpen={compareOpen}
        compareIds={compareIds}
        onClose={() => setCompareOpen(false)}
        onRemoveCompare={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
        onTryIn3D={(frame) => handleSelectStudioFrame(frame)}
      />

      <CartDrawerDialog
        isOpen={cartOpen}
        items={cart}
        goldActive={goldActive}
        onToggleGold={() => setGoldActive((g) => !g)}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(cartId, delta) =>
          setCart((prev) =>
            prev
              .map((item) => (item.cartId === cartId ? { ...item, quantity: item.quantity + delta } : item))
              .filter((item) => item.quantity > 0)
          )
        }
        onRemoveItem={(cartId) => setCart((prev) => prev.filter((item) => item.cartId !== cartId))}
        onClearCart={() => setCart([])}
      />

      <AuthPortalModal
        isOpen={authOpen}
        user={currentUser}
        goldActive={goldActive}
        savedPrescription={savedPrescription}
        savedBookings={savedBookings}
        wishlistCount={wishlistIds.length}
        homeTrialCount={homeTrialIds.length}
        onClose={() => setAuthOpen(false)}
        onSignIn={(account) => setCurrentUser(account)}
        onSignOut={() => setCurrentUser(null)}
        onNavigateSection={(id) => scrollToSection(id)}
      />
    </div>
  );
}

export default App;
