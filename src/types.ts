export interface SalesRepInfo {
  name: string;
  phone: string;
  rawPhone: string;
  role: string;
  zaloUrl: string;
}

export interface ProductVerification {
  source: string;
  verifiedBy: string;
  verifiedAt: string;
  matchedFields: string[];
}

export interface ProductVariant {
  id: string;
  name: string;
  sku?: string;
  mpn?: string;
  gtin?: string;
  hsCode?: string;
  countryOfOrigin?: string;
  grossWeight?: number;
  weightUnit?: string;
  moq?: number;
  packagingUnit?: number;
  packUnit?: string;
  verification?: ProductVerification;
  badge?: string;
  image?: string;
  images?: string[];
  stock?: number;
  shortDesc?: string;
  specs?: Record<string, string>;
  dimensions?: ProductVariantDimensions;
  highlights?: string[];
  unit?: string;
  price?: string;
}

/** Explicit metric dimensions, populated only when the source labels the measure. */
export interface ProductVariantDimensions {
  cuttingDiameterMm?: number; // D: cutting diameter.
  shankDiameterMm?: number; // d: shank diameter.
  fluteLengthMm?: number; // l: cutting-edge/flute length.
  overallLengthMm?: number; // L: overall length.
  cornerRadiusMm?: number; // R: corner radius.
}

/**
 * Explicit, verified catalog facets. Do not infer these values from free-text
 * specifications, product-material labels, names, or marketing descriptions.
 */
export interface ProductTechnicalFacets {
  workpieceMaterials?: string[]; // Materials processed by the tool, not tool-body materials.
  coatings?: string[];
  workpieceHardnessHrc?: number[]; // Explicit supported workpiece hardness values.
  fluteCounts?: number[];
}

export type MurrplastikGroupCode = 'ACS' | 'EFK' | 'KDH' | 'SUV' | 'AUR';

export interface Product {
  id: string;
  name: string;
  sku: string;
  mpn?: string;
  gtin?: string;
  hsCode?: string;
  countryOfOrigin?: string;
  grossWeight?: number;
  weightUnit?: string;
  moq?: number;
  packagingUnit?: number;
  packUnit?: string;
  verification?: ProductVerification;
  brand: string;
  category: string;
  categorySlug: string;
  murrplastikGroup?: MurrplastikGroupCode;
  origin: string;
  image: string;
  images?: string[];
  stock: number;
  stockStatus: 'In Stock' | 'Low Stock' | 'Contact Order';
  hideStockBadge?: boolean;
  stockLocation?: string; // e.g. "Kho Bắc Ninh (Sẵn 15 bộ)", "Kho TP.HCM (Sẵn 8 bộ)"
  price?: string; // e.g. "2.450.000 đ" or "Liên hệ báo giá dự án"
  unit?: string; // e.g. "cái", "bộ", "cuộn"
  shortDesc: string;
  highlights?: string[];
  specs: Record<string, string>;
  technicalFacets?: ProductTechnicalFacets;
  features?: string[];
  applications?: Array<{ name: string; desc: string; icon?: string }>;
  documents?: Array<{ name: string; type: string; size: string; url?: string }>;
  includedAccessories?: string[];
  tags?: string;
  salesRep?: SalesRepInfo;
  variantLabel?: string;
  variants?: ProductVariant[];
}

export interface Document {
  id: string;
  title: string;
  sku: string;
  brand: string;
  size: string;
  category: string;
  type: 'PDF' | 'CAD' | '3D STEP' | 'Cert';
  updatedAt: string;
  downloadCount: number;
  url?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  projectNote?: string;
}

export interface Partner {
  name: string;
  logoText: string;
  country: string;
  category: string;
  description: string;
  url?: string;
  brandColor?: string;
  hoverBorderClass?: string;
  hoverBgClass?: string;
  hoverTextClass?: string;
  categorySlug?: string;
}

export interface Solution {
  id: string;
  title: string;
  subtitle: string;
  desc: string;
  iconName: string;
  tag: string;
  badge: string;
  bgGradient: string;
  featuredProductsCount: number;
  standards: string[];
}

export interface IndustryApplication {
  id: string;
  name: string;
  enName: string;
  iconName: string;
  desc: string;
  typicalTools: string[];
}
