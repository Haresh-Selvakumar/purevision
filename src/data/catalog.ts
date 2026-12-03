import { EyewearFrame, LensPackage, LensTintId } from '../types/eyewear';

export const LENS_TINTS: Record<
  LensTintId,
  {
    id: LensTintId;
    label: string;
    hex: string;
    opacity: number;
    transmission: number;
    swatch: string;
    description: string;
  }
> = {
  'clear-ar': {
    id: 'clear-ar',
    label: 'Crystal AR',
    hex: '#d8f3ec',
    opacity: 0.16,
    transmission: 0.9,
    swatch: 'linear-gradient(135deg, #f3faf8 0%, #cce8e0 100%)',
    description: '99.4% light transmission with emerald anti-reflective coating'
  },
  'blue-cut': {
    id: 'blue-cut',
    label: 'Blu-Shield Digital',
    hex: '#d9ecff',
    opacity: 0.22,
    transmission: 0.85,
    swatch: 'linear-gradient(135deg, #eef6ff 0%, #b9dafc 100%)',
    description: '420nm blue-violet filter for screens & studio lighting'
  },
  'emerald-sun': {
    id: 'emerald-sun',
    label: 'Polarized Jade',
    hex: '#0e3f35',
    opacity: 0.78,
    transmission: 0.22,
    swatch: 'linear-gradient(135deg, #1b6b5c 0%, #092b24 100%)',
    description: 'UV400 polarized G-15 heritage green glare shield'
  },
  'amber-sun': {
    id: 'amber-sun',
    label: 'Champagne Amber',
    hex: '#8f5d24',
    opacity: 0.68,
    transmission: 0.34,
    swatch: 'linear-gradient(135deg, #e0b36c 0%, #7c4d19 100%)',
    description: 'Warm contrast-enhancing gradient sun tint'
  },
  'rose-tint': {
    id: 'rose-tint',
    label: 'Pearl Rose',
    hex: '#a95d6c',
    opacity: 0.5,
    transmission: 0.55,
    swatch: 'linear-gradient(135deg, #f0b8c3 0%, #994959 100%)',
    description: 'Soft editorial fashion tint with UV400 protection'
  },
  photochromic: {
    id: 'photochromic',
    label: 'Day-Night Adaptive',
    hex: '#222829',
    opacity: 0.58,
    transmission: 0.42,
    swatch: 'linear-gradient(135deg, #eef2f3 0%, #2b3234 100%)',
    description: 'Clear indoors, darkens in 18s under direct sunlight'
  }
};

export const LENS_PACKAGES: LensPackage[] = [
  {
    id: 'frame-only',
    name: 'Demo Frame Only',
    subtitle: 'Display polycarbonate lenses — ideal for local glazing',
    index: '1.50 Standard',
    priceInr: 0,
    coatings: ['UV380 Basic', 'Factory Polish'],
    recommendedFor: 'Fashion / Local Optician Glazing'
  },
  {
    id: 'pv-blu-shield',
    name: 'Pure Vision Blu-Shield 1.61',
    subtitle: 'Digital eye-strain relief with hydrophobic & anti-smudge coat',
    index: '1.61 Thin Aspheric',
    priceInr: 1200,
    badge: 'Most Popular',
    coatings: ['Blue-Light Filter', 'Emerald Anti-Glare', 'Scratch Guard', 'Hydrophobic'],
    recommendedFor: 'Single Vision (±4.00D) & Computer Use'
  },
  {
    id: 'daynera-ultralite',
    name: 'Daynera Ultra-Thin 1.67 HD',
    subtitle: 'Featherlight high-index optics with edge-to-edge clarity',
    index: '1.67 High-Index',
    priceInr: 2400,
    badge: 'High Power Fit',
    coatings: ['Super Anti-Reflective', 'Oleophobic', 'UV400', 'Edge Polish'],
    recommendedFor: 'Powers above ±3.50D & Rimless Frames'
  },
  {
    id: 'pv-photochromic',
    name: 'Pure Vision SunShift Adaptive',
    subtitle: 'Indoor crystal clarity that tints dark outdoors automatically',
    index: '1.61 Photochromic',
    priceInr: 2900,
    coatings: ['Rapid UV Tint', 'Anti-Glare', 'Dust Repellent', 'UV400'],
    recommendedFor: 'Commuters & Outdoor Wear'
  },
  {
    id: 'daynera-progressive',
    name: 'Daynera Freeform Progressive',
    subtitle: 'Seamless near, intermediate & distance zones with zero jump',
    index: '1.67 Digital Freeform',
    priceInr: 4200,
    badge: 'Multifocal Precision',
    coatings: ['Wide Corridor HD', 'Anti-Fatigue', 'Super Hydrophobic', 'UV400'],
    recommendedFor: 'Reading + Distance (+ADD Powers)'
  }
];

export const EYEWEAR_CATALOG: EyewearFrame[] = [
  {
    id: 'aurelia-arch-01',
    sku: 'DYN-AT-101',
    name: 'Aurelia Arch',
    collection: 'Daynera Atelier',
    category: 'Eyeglasses',
    shape: 'geometric',
    material: 'Japanese Beta-Titanium & Mazzucchelli Acetate',
    weightGrams: 13,
    priceInr: 3490,
    originalPriceInr: 4990,
    rating: 4.9,
    reviewCount: 248,
    badge: 'Signature 3D',
    tagline: 'Sculpted octagonal rim with champagne-brass hinge pins',
    description:
      'Engineered in Pure Vision’s optical studio, Aurelia Arch pairs featherweight beta-titanium temples with an architectural softened octagon silhouette.',
    recommendedFaces: ['Oval', 'Round', 'Heart'],
    dimensions: {
      lensWidth: 50,
      bridge: 19,
      temple: 145,
      totalWidth: 136,
      sizeLabel: 'Medium (M)'
    },
    colorways: [
      {
        id: 'obsidian-brass',
        name: 'Obsidian & Brass',
        frameHex: '#181c1b',
        templeHex: '#c59b5f',
        metalHex: '#d4af7a',
        swatchGradient: 'linear-gradient(135deg, #181c1b 55%, #d4af7a 55%)',
        defaultTint: 'clear-ar'
      },
      {
        id: 'emerald-tortoise',
        name: 'Deep Jade Acetate',
        frameHex: '#0f4c43',
        templeHex: '#0b3831',
        metalHex: '#d4af7a',
        swatchGradient: 'linear-gradient(135deg, #0f4c43 60%, #d4af7a 100%)',
        defaultTint: 'clear-ar'
      },
      {
        id: 'crystal-pearl',
        name: 'Crystal Pearl',
        frameHex: '#e7e2d8',
        templeHex: '#c9b496',
        metalHex: '#d4af7a',
        swatchGradient: 'linear-gradient(135deg, #f3efe7 50%, #c9b496 100%)',
        defaultTint: 'blue-cut',
        translucent: true
      }
    ],
    features: ['13g Featherweight', '5-Barrel German Hinge', 'Adjustable Nose Pads']
  },
  {
    id: 'kensington-browline',
    sku: 'DYN-PV-204',
    name: 'Vespera Browline',
    collection: 'Pure Vision Lab',
    category: 'Eyeglasses',
    shape: 'wayfarer',
    material: 'Hand-Finished Bio-Acetate & Steel Core',
    weightGrams: 19,
    priceInr: 2690,
    originalPriceInr: 3690,
    rating: 4.8,
    reviewCount: 312,
    badge: 'Bestseller',
    tagline: 'Timeless square-wayfarer poise with sculpted keyhole bridge',
    description:
      'A confident everyday frame tuned for balanced proportions across Indian & global facial bridges with zero-slip temple tips.',
    recommendedFaces: ['Round', 'Oval', 'Diamond'],
    dimensions: {
      lensWidth: 52,
      bridge: 18,
      temple: 145,
      totalWidth: 140,
      sizeLabel: 'Medium (M)'
    },
    colorways: [
      {
        id: 'havana-amber',
        name: 'Warm Havana',
        frameHex: '#4f301d',
        templeHex: '#3f2414',
        metalHex: '#c59b5f',
        swatchGradient: 'linear-gradient(135deg, #6b3f23 40%, #2a180e 100%)',
        defaultTint: 'clear-ar'
      },
      {
        id: 'matte-onyx',
        name: 'Matte Onyx',
        frameHex: '#151817',
        templeHex: '#151817',
        metalHex: '#9ba6a3',
        swatchGradient: 'linear-gradient(135deg, #272b2a 0%, #101312 100%)',
        defaultTint: 'blue-cut'
      },
      {
        id: 'sage-smoke',
        name: 'Smoked Sage',
        frameHex: '#4c635b',
        templeHex: '#3c5049',
        metalHex: '#d4af7a',
        swatchGradient: 'linear-gradient(135deg, #5d786e 0%, #344740 100%)',
        defaultTint: 'clear-ar',
        translucent: true
      }
    ],
    features: ['Keyhole Comfort Bridge', 'Spring Flex Hinge', 'Rx Ready']
  },
  {
    id: 'solis-aviator-rx',
    sku: 'DYN-HT-309',
    name: 'Solis Double-Bridge',
    collection: 'Heritage Titanium',
    category: 'Sunglasses',
    shape: 'aviator',
    material: 'Aerospace Titanium Wire',
    weightGrams: 11,
    priceInr: 3990,
    originalPriceInr: 5490,
    rating: 4.9,
    reviewCount: 189,
    badge: 'Polarized UV400',
    tagline: 'Razor-thin double-bridge aviator with polarized G-15 optics',
    description:
      'Precision-milled titanium wire reduces pressure marks while delivering crisp optical polarization and anti-glare back coating.',
    recommendedFaces: ['Square', 'Oval', 'Heart'],
    dimensions: {
      lensWidth: 55,
      bridge: 16,
      temple: 148,
      totalWidth: 144,
      sizeLabel: 'Wide (L)'
    },
    colorways: [
      {
        id: 'brushed-gold',
        name: 'Brushed Champagne Gold',
        frameHex: '#c59b5f',
        templeHex: '#c59b5f',
        metalHex: '#e2c590',
        swatchGradient: 'linear-gradient(135deg, #e2c590 0%, #9b7339 100%)',
        defaultTint: 'emerald-sun'
      },
      {
        id: 'gunmetal-slate',
        name: 'Gunmetal Slate',
        frameHex: '#3f4749',
        templeHex: '#3f4749',
        metalHex: '#6d777a',
        swatchGradient: 'linear-gradient(135deg, #596366 0%, #24292b 100%)',
        defaultTint: 'amber-sun'
      }
    ],
    features: ['11g Aerospace Titanium', 'Polarized UV400', 'Silicone Air-Pads']
  },
  {
    id: 'lumen-round-zero',
    sku: 'DYN-PV-118',
    name: 'Lumen Pantos Round',
    collection: 'Pure Vision Lab',
    category: 'Computer Blue-Cut',
    shape: 'round',
    material: 'Swiss TR-90 & Brushed Brass Rim',
    weightGrams: 14,
    priceInr: 2190,
    originalPriceInr: 2990,
    rating: 4.8,
    reviewCount: 410,
    badge: 'Blu-Shield Included',
    tagline: 'Intellectual round profile built for 10-hour screen marathons',
    description:
      'Comes pre-configured with Pure Vision 420nm Blu-Shield lenses to cut digital eye fatigue without amber color distortion.',
    recommendedFaces: ['Square', 'Diamond', 'Heart'],
    dimensions: {
      lensWidth: 48,
      bridge: 20,
      temple: 142,
      totalWidth: 133,
      sizeLabel: 'Narrow (S)'
    },
    colorways: [
      {
        id: 'antique-brass',
        name: 'Antique Brass',
        frameHex: '#9c7846',
        templeHex: '#202423',
        metalHex: '#c59b5f',
        swatchGradient: 'linear-gradient(135deg, #b89158 50%, #202423 50%)',
        defaultTint: 'blue-cut'
      },
      {
        id: 'obsidian-silver',
        name: 'Obsidian & Silver',
        frameHex: '#1b1f1e',
        templeHex: '#8d9694',
        metalHex: '#b4bdbb',
        swatchGradient: 'linear-gradient(135deg, #1b1f1e 50%, #b4bdbb 50%)',
        defaultTint: 'blue-cut'
      }
    ],
    features: ['Zero-Distortion Blue Cut', 'Ultra-Flex TR-90', 'Anti-Fatigue']
  },
  {
    id: 'celeste-cat-eye',
    sku: 'DYN-AT-412',
    name: 'Celeste Uptown',
    collection: 'Daynera Atelier',
    category: 'Eyeglasses',
    shape: 'cat-eye',
    material: 'Hand-Carved Italian Cellulose Acetate',
    weightGrams: 17,
    priceInr: 3190,
    originalPriceInr: 4490,
    rating: 4.9,
    reviewCount: 164,
    badge: 'Atelier Drop',
    tagline: 'Lifted editorial cat-eye geometry with pearlized temple inlay',
    description:
      'Designed to lift cheekbones and frame expressive eyes, Celeste blends architectural angles with jewel-toned depth.',
    recommendedFaces: ['Round', 'Square', 'Diamond'],
    dimensions: {
      lensWidth: 51,
      bridge: 17,
      temple: 142,
      totalWidth: 136,
      sizeLabel: 'Medium (M)'
    },
    colorways: [
      {
        id: 'burgundy-pearl',
        name: 'Velvet Garnet',
        frameHex: '#5e1f2b',
        templeHex: '#4b1620',
        metalHex: '#d4af7a',
        swatchGradient: 'linear-gradient(135deg, #7e2b3b 0%, #3d111a 100%)',
        defaultTint: 'clear-ar'
      },
      {
        id: 'emerald-ivory',
        name: 'Pure Emerald',
        frameHex: '#0f4c43',
        templeHex: '#12594e',
        metalHex: '#e2c590',
        swatchGradient: 'linear-gradient(135deg, #15695c 0%, #09302a 100%)',
        defaultTint: 'rose-tint'
      }
    ],
    features: ['Carved Bevel Brow', 'Pearl Wire Core', 'Hypoallergenic']
  },
  {
    id: 'zenith-rimless',
    sku: 'DYN-HT-505',
    name: 'Zenith Air Rimless',
    collection: 'Heritage Titanium',
    category: 'Reading',
    shape: 'rimless',
    material: 'Memory Titanium Bridge & Temples',
    weightGrams: 8,
    priceInr: 4290,
    originalPriceInr: 5890,
    rating: 4.9,
    reviewCount: 142,
    badge: 'Featherlight 8g',
    tagline: 'Barely-there rimless architecture built for all-day executives',
    description:
      'At just 8 grams, Zenith virtually disappears on your face. Ideal for progressive, reading, and high-clarity office wear.',
    recommendedFaces: ['Oval', 'Round', 'Square', 'Heart', 'Diamond'],
    dimensions: {
      lensWidth: 53,
      bridge: 18,
      temple: 146,
      totalWidth: 139,
      sizeLabel: 'Medium (M)'
    },
    colorways: [
      {
        id: 'champagne-wire',
        name: 'Champagne Gold',
        frameHex: '#c59b5f',
        templeHex: '#c59b5f',
        metalHex: '#d4af7a',
        swatchGradient: 'linear-gradient(135deg, #e5c998 0%, #a57d44 100%)',
        defaultTint: 'clear-ar'
      },
      {
        id: 'titanium-platinum',
        name: 'Brushed Platinum',
        frameHex: '#a9b2b0',
        templeHex: '#a9b2b0',
        metalHex: '#cfd6d4',
        swatchGradient: 'linear-gradient(135deg, #dce2e0 0%, #7d8785 100%)',
        defaultTint: 'blue-cut'
      }
    ],
    features: ['8g Weightless Feel', 'Compression Mounts', 'Progressive Ready']
  },
  {
    id: 'veranda-solstice',
    sku: 'DYN-SS-610',
    name: 'Veranda Solstice',
    collection: 'Solstice Sun',
    category: 'Sunglasses',
    shape: 'wayfarer',
    material: 'Plant-Based Bio-Acetate',
    weightGrams: 22,
    priceInr: 2890,
    originalPriceInr: 3990,
    rating: 4.7,
    reviewCount: 205,
    badge: 'Rx Sun Ready',
    tagline: 'Bold coastal wayfarer with polarized mineral-grade optics',
    description:
      'Cut from eco-conscious bio-acetate with deep beveled rims that accommodate both zero-power and prescription sun lenses.',
    recommendedFaces: ['Oval', 'Round', 'Heart'],
    dimensions: {
      lensWidth: 54,
      bridge: 19,
      temple: 148,
      totalWidth: 145,
      sizeLabel: 'Wide (L)'
    },
    colorways: [
      {
        id: 'espresso-amber',
        name: 'Espresso Tortoise',
        frameHex: '#3c2416',
        templeHex: '#3c2416',
        metalHex: '#d4af7a',
        swatchGradient: 'linear-gradient(135deg, #623c24 0%, #24140b 100%)',
        defaultTint: 'amber-sun'
      },
      {
        id: 'obsidian-jade',
        name: 'Obsidian Night',
        frameHex: '#111514',
        templeHex: '#111514',
        metalHex: '#d4af7a',
        swatchGradient: 'linear-gradient(135deg, #252b29 0%, #090c0b 100%)',
        defaultTint: 'emerald-sun'
      }
    ],
    features: ['Polarized Glare Block', 'Prescription Sun Ready', 'Deep Sun Bevel']
  },
  {
    id: 'junior-nova',
    sku: 'DYN-KD-702',
    name: 'Nova Flex Junior',
    collection: 'Pure Vision Lab',
    category: 'Kids',
    shape: 'round',
    material: '180° Bendable Unbreakable TPEE',
    weightGrams: 10,
    priceInr: 1590,
    originalPriceInr: 2290,
    rating: 4.9,
    reviewCount: 176,
    badge: 'Kids SafeFlex',
    tagline: 'Impact-tested flexible eyewear engineered for active kids (6–13 yrs)',
    description:
      'Built with hinge-free memory polymers and shatter-resistant polycarbonate blue-cut lenses for study & play.',
    recommendedFaces: ['Oval', 'Square', 'Round', 'Heart'],
    dimensions: {
      lensWidth: 45,
      bridge: 16,
      temple: 130,
      totalWidth: 124,
      sizeLabel: 'Narrow (S)'
    },
    colorways: [
      {
        id: 'lagoon-teal',
        name: 'Lagoon Teal',
        frameHex: '#196f63',
        templeHex: '#13534a',
        metalHex: '#d4af7a',
        swatchGradient: 'linear-gradient(135deg, #218f80 0%, #104941 100%)',
        defaultTint: 'blue-cut'
      },
      {
        id: 'cobalt-spark',
        name: 'Deep Navy',
        frameHex: '#1c3252',
        templeHex: '#162742',
        metalHex: '#c59b5f',
        swatchGradient: 'linear-gradient(135deg, #284775 0%, #122036 100%)',
        defaultTint: 'clear-ar'
      }
    ],
    features: ['180° Twist-Proof', 'Shatterproof Polycarbonate', 'Soft Nose Saddle']
  }
];
