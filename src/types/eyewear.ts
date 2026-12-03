export type FrameCategory =
  | 'Eyeglasses'
  | 'Sunglasses'
  | 'Computer Blue-Cut'
  | 'Kids'
  | 'Reading';

export type FrameShape =
  | 'wayfarer'
  | 'round'
  | 'aviator'
  | 'cat-eye'
  | 'geometric'
  | 'rimless';

export type FaceShape = 'Oval' | 'Round' | 'Square' | 'Heart' | 'Diamond';

export type LensTintId =
  | 'clear-ar'
  | 'blue-cut'
  | 'emerald-sun'
  | 'amber-sun'
  | 'rose-tint'
  | 'photochromic';

export interface FrameColorway {
  id: string;
  name: string;
  frameHex: string;
  templeHex: string;
  metalHex: string;
  swatchGradient: string;
  defaultTint: LensTintId;
  translucent?: boolean;
}

export interface FrameDimensions {
  lensWidth: number;
  bridge: number;
  temple: number;
  totalWidth: number;
  sizeLabel: 'Narrow (S)' | 'Medium (M)' | 'Wide (L)';
}

export interface EyewearFrame {
  id: string;
  sku: string;
  name: string;
  collection: 'Daynera Atelier' | 'Pure Vision Lab' | 'Heritage Titanium' | 'Solstice Sun';
  category: FrameCategory;
  shape: FrameShape;
  material: string;
  weightGrams: number;
  priceInr: number;
  originalPriceInr: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  tagline: string;
  description: string;
  recommendedFaces: FaceShape[];
  dimensions: FrameDimensions;
  colorways: FrameColorway[];
  features: string[];
}

export interface LensPackage {
  id: string;
  name: string;
  subtitle: string;
  index: string;
  priceInr: number;
  coatings: string[];
  recommendedFor: string;
  badge?: string;
}

export interface PrescriptionEye {
  sph: string;
  cyl: string;
  axis: string;
  add: string;
}

export interface PrescriptionData {
  profileName: string;
  lensType: 'Single Vision' | 'Zero Power Blue-Cut' | 'Bifocal' | 'Progressive HD';
  od: PrescriptionEye;
  os: PrescriptionEye;
  pd: number;
  uploadedFileName?: string;
  notes?: string;
}

export interface CartItem {
  cartId: string;
  frame: EyewearFrame;
  colorway: FrameColorway;
  lensPackage: LensPackage;
  lensTint: LensTintId;
  prescription?: PrescriptionData;
  quantity: number;
}

export interface BookingDetails {
  id: string;
  mode: 'Home Eye Check-up' | 'In-Store Pure Vision Visit';
  service: string;
  date: string;
  timeSlot: string;
  customerName: string;
  phone: string;
  pincode: string;
  address: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email?: string;
  phone: string;
  authMethod: 'otp' | 'password' | 'google' | 'apple';
  joinedAt: string;
}
