import { useEffect, useState } from 'react';
import {
  Heart,
  Menu,
  ShoppingBag,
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
import { CampaignHero } from './components/CampaignHero';
import { VirtualTryOnStudio } from './components/VirtualTryOnStudio';
import { CatalogSection } from './components/CatalogSection';
import { DigitalServicesHub } from './components/DigitalServicesHub';
import { StoreStory } from './components/StoreStory';
import { PrescriptionModal } from './components/PrescriptionModal';
import { CompareModal } from './components/CompareModal';
import { CartDrawerDialog } from './components/CartDrawerDialog';
import { AuthPortalModal } from './components/AuthPortalModal';

export function App() {
  const [studioFrame, setStudioFrame] = useState<EyewearFrame>(EYEWEAR_CATALOG[0]);
  const [studioColorway, setStudioColorway] = useState<FrameColorway>(EYEWEAR_CATALOG[0].colorways[0]);
  const [studioTint, setStudioTint] = useState<LensTintId>(EYEWEAR_CATALOG[0].colorways[0].defaultTint);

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
        <strong>Preview store.</strong> Use sample details only. Orders and bookings are demos.
      </aside>
      {/* Top Champagne Brass Scroll Progress Hairline */}
      <div id="scroll-progress" className="scroll-progress-bar" aria-hidden="true" />

      {/* Sticky Glass Navigation */}
      <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
        <div className="container header-inner">
          <a href="#top" className="brand-mark">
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
            <button type="button" className="header-text" aria-label="Search frames" onClick={() => {
              document.getElementById('frame-search')?.focus();
            }}>Search</button>
            <button type="button" className="header-text member-link" aria-label="Open member account" onClick={() => setAuthOpen(true)}>
              <User size={17} aria-hidden="true" />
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
        <CampaignHero onTry={handleSelectStudioFrame} />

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
