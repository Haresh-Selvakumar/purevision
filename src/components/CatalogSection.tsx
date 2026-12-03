import React, { useMemo, useState } from 'react';
import {
  Cuboid,
  Eye,
  Heart,
  PackagePlus,
  Scale,
  Search,
  Star
} from 'lucide-react';
import { EYEWEAR_CATALOG } from '../data/catalog';
import {
  EyewearFrame,
  FrameCategory,
  FrameColorway,
  FrameShape,
  LensTintId
} from '../types/eyewear';
import { FrameIllustration } from './FrameIllustration';

interface CatalogSectionProps {
  wishlistIds: string[];
  compareIds: string[];
  homeTrialIds: string[];
  onToggleWishlist: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onToggleHomeTrial: (id: string) => void;
  onOpenCompare: () => void;
  onTryIn3D: (frame: EyewearFrame, colorway: FrameColorway, tint: LensTintId) => void;
  onConfigureLenses: (frame: EyewearFrame, colorway: FrameColorway, tint: LensTintId) => void;
}

const CATEGORIES: Array<'All' | FrameCategory> = [
  'All',
  'Eyeglasses',
  'Sunglasses',
  'Computer Blue-Cut',
  'Reading',
  'Kids'
];

const SHAPES: Array<'all' | FrameShape> = [
  'all',
  'geometric',
  'wayfarer',
  'aviator',
  'round',
  'cat-eye',
  'rimless'
];

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  wishlistIds,
  compareIds,
  homeTrialIds,
  onToggleWishlist,
  onToggleCompare,
  onToggleHomeTrial,
  onOpenCompare,
  onTryIn3D,
  onConfigureLenses
}) => {
  const [category, setCategory] = useState<'All' | FrameCategory>('All');
  const [shape, setShape] = useState<'all' | FrameShape>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'lightest'>('featured');
  const [selectedColorways, setSelectedColorways] = useState<Record<string, string>>({});

  const filteredFrames = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = EYEWEAR_CATALOG.filter((f) => {
      if (category !== 'All' && f.category !== category) return false;
      if (shape !== 'all' && f.shape !== shape) return false;
      if (
        q &&
        !f.name.toLowerCase().includes(q) &&
        !f.collection.toLowerCase().includes(q) &&
        !f.material.toLowerCase().includes(q) &&
        !f.shape.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.priceInr - b.priceInr);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.priceInr - a.priceInr);
    if (sortBy === 'lightest') return [...list].sort((a, b) => a.weightGrams - b.weightGrams);
    return list;
  }, [category, shape, query, sortBy]);

  return (
    <section id="collection" className="catalog-section">
      <div className="container">
        <div className="scroll-reveal" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem' }}>
          <div>
            <span className="eyebrow">Architectural Eyewear Collection</span>
            <h2 className="section-title" style={{ marginBlockStart: '0.4rem' }}>
              Curated Frames by DAYNERA
            </h2>
            <p className="section-lead" style={{ marginBlockStart: '0.5rem' }}>
              Hand-finished Italian acetates, aerospace beta-titanium, and blue-light optics calibrated by Pure Vision.
            </p>
          </div>

          {compareIds.length > 0 && (
            <button type="button" className="btn btn-brass" onClick={onOpenCompare}>
              <Scale size={16} aria-hidden="true" />
              Compare Selected ({compareIds.length}/3)
            </button>
          )}
        </div>

        {/* Category Tabs */}
        <div
          className="tablist"
          role="tablist"
          aria-label="Eyewear Categories"
          style={{ marginBlockStart: '1.75rem' }}
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              className="tab-btn"
              aria-selected={category === cat}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search, Shape Filter & Sort Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.9rem',
            marginBlockStart: '1.25rem'
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
            {SHAPES.map((s) => (
              <button
                key={s}
                type="button"
                className={shape === s ? 'btn btn-primary' : 'btn btn-outline'}
                style={{ minBlockSize: '2.15rem', paddingInline: '0.85rem', fontSize: '0.8rem', textTransform: 'capitalize' }}
                onClick={() => setShape(s)}
              >
                {s === 'all' ? 'All Shapes' : s}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={15}
                style={{ position: 'absolute', insetInlineStart: '0.75rem', insetBlockStart: '50%', transform: 'translateY(-50%)', color: 'var(--pv-slate-ink)' }}
                aria-hidden="true"
              />
              <input
                type="search"
                className="field-input"
                aria-label="Search frames"
                placeholder="Search frames, titanium..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ paddingInlineStart: '2.15rem', minInlineSize: '210px' }}
              />
            </div>

            <select
              className="field-select"
              aria-label="Sort eyewear"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="lightest">Weight: Lightest First</option>
            </select>
          </div>
        </div>

        {/* Catalog Grid */}
        {filteredFrames.length === 0 ? (
          <div
            style={{
              marginBlockStart: '2rem',
              padding: '3rem 1.5rem',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--pv-pearl)',
              border: '1px solid var(--pv-border)',
              textAlign: 'center'
            }}
          >
            <p style={{ fontWeight: 600 }}>No frames match those filters.</p>
            <button
              type="button"
              className="btn btn-outline"
              style={{ marginBlockStart: '0.85rem' }}
              onClick={() => {
                setCategory('All');
                setShape('all');
                setQuery('');
              }}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="catalog-grid">
            {filteredFrames.map((frame) => {
              const activeCwId = selectedColorways[frame.id] ?? frame.colorways[0].id;
              const colorway = frame.colorways.find((c) => c.id === activeCwId) ?? frame.colorways[0];
              const isWishlisted = wishlistIds.includes(frame.id);
              const isCompared = compareIds.includes(frame.id);
              const isInTrial = homeTrialIds.includes(frame.id);

              return (
                <article
                  key={frame.id}
                  className="frame-card scroll-reveal"
                  onPointerMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
                  }}
                >
                  <div className="frame-preview">
                    {frame.badge && (
                      <span
                        style={{
                          position: 'absolute',
                          insetBlockStart: '0.75rem',
                          insetInlineStart: '0.75rem',
                          padding: '0.24rem 0.65rem',
                          borderRadius: '999px',
                          background: 'var(--pv-jade)',
                          color: 'var(--pv-pearl)',
                          fontSize: '0.72rem',
                          fontWeight: 700
                        }}
                      >
                        {frame.badge}
                      </span>
                    )}

                    <div style={{ position: 'absolute', insetBlockStart: '0.65rem', insetInlineEnd: '0.65rem', display: 'flex', gap: '0.35rem' }}>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={isWishlisted ? `Remove ${frame.name} from wishlist` : `Save ${frame.name} to wishlist`}
                        aria-pressed={isWishlisted}
                        onClick={() => onToggleWishlist(frame.id)}
                        style={{
                          minInlineSize: '2.1rem',
                          minBlockSize: '2.1rem',
                          color: isWishlisted ? '#b4233b' : undefined
                        }}
                      >
                        <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={isCompared ? `Remove ${frame.name} from compare` : `Compare ${frame.name}`}
                        aria-pressed={isCompared}
                        onClick={() => onToggleCompare(frame.id)}
                        style={{
                          minInlineSize: '2.1rem',
                          minBlockSize: '2.1rem',
                          background: isCompared ? 'var(--pv-brass-tint)' : undefined
                        }}
                      >
                        <Scale size={15} aria-hidden="true" />
                      </button>
                    </div>

                    <FrameIllustration
                      shape={frame.shape}
                      colorway={colorway}
                      tintId={colorway.defaultTint}
                    />
                  </div>

                  <div className="frame-card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--pv-jade)' }}>
                          {frame.collection}
                        </div>
                        <h3 className="font-display" style={{ fontSize: '1.55rem', lineHeight: 1.1 }}>
                          {frame.name}
                        </h3>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', fontWeight: 700 }}>
                        <Star size={14} fill="#c59b5f" color="#c59b5f" aria-hidden="true" />
                        <span>{frame.rating}</span>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.84rem', color: 'var(--pv-slate-ink)' }}>{frame.tagline}</p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                        {frame.colorways.map((cw) => (
                          <button
                            key={cw.id}
                            type="button"
                            className="swatch-btn"
                            aria-label={`${frame.name} in ${cw.name}`}
                            aria-pressed={cw.id === colorway.id}
                            style={{ background: cw.swatchGradient }}
                            onClick={() =>
                              setSelectedColorways((prev) => ({
                                ...prev,
                                [frame.id]: cw.id
                              }))
                            }
                          />
                        ))}
                      </div>
                      <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--pv-slate-ink)' }}>
                        {frame.dimensions.sizeLabel} • {frame.weightGrams}g
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', marginBlockStart: 'auto', paddingBlockStart: '0.35rem' }}>
                      <strong className="font-mono" style={{ fontSize: '1.15rem' }}>
                        ₹{frame.priceInr.toLocaleString('en-IN')}
                      </strong>
                      <span className="font-mono" style={{ fontSize: '0.82rem', color: 'var(--pv-slate-ink)', textDecoration: 'line-through' }}>
                        ₹{frame.originalPriceInr.toLocaleString('en-IN')}
                      </span>
                      <span style={{ fontSize: '0.74rem', color: 'var(--pv-jade)', fontWeight: 600 }}>
                        Gold BOGO Eligible
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ minBlockSize: '2.4rem', paddingInline: '0.65rem', fontSize: '0.82rem' }}
                        onClick={() => onTryIn3D(frame, colorway, colorway.defaultTint)}
                      >
                        <Cuboid size={15} aria-hidden="true" />
                        3D Try-On
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ minBlockSize: '2.4rem', paddingInline: '0.65rem', fontSize: '0.82rem' }}
                        onClick={() => onConfigureLenses(frame, colorway, colorway.defaultTint)}
                      >
                        <Eye size={15} aria-hidden="true" />
                        Select Lenses
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleHomeTrial(frame.id)}
                      style={{
                        border: 0,
                        background: 'transparent',
                        padding: '0.2rem 0',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: isInTrial ? 'var(--pv-jade)' : 'var(--pv-slate-ink)',
                        cursor: 'pointer'
                      }}
                    >
                      <PackagePlus size={14} aria-hidden="true" />
                      {isInTrial ? 'Added to Free Home Trial Box ✓' : 'Add to 3-Frame Home Trial'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
