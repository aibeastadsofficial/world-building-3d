export type MaterialCategory =
  | "wood"
  | "stone"
  | "leather"
  | "fabric"
  | "weave"
  | "metal"
  | "laminate";

export interface MaterialItem {
  id: string;
  slug: string;
  name: string;
  category: MaterialCategory;
  hexColor: string;
  roughness: number;
  metalness: number;
  normalScale: number;
  description: string;
  origin: string;
  careNotes: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  colorHex: string;
  materialSlug: string;
  isDefault?: boolean;
}

export type CatalogueModelKey =
  | "accent-chair"
  | "living-room"
  | "walnut-sideboard"
  | "olive-sectional"
  | "lounge-chair"
  | "dining-table"
  | "bed-frame"
  | "wardrobe"
  | "floor-lamp"
  | "coffee-table"
  | "decor-vessels";

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  categorySlug: string;
  categoryName: string;
  catalogueChapter: number | null;
  modelKey: CatalogueModelKey;
  description: string;
  upholsterySummary: string;
  frameSummary: string;
  dimensionsCm: {
    width: number;
    depth: number;
    height: number;
  };
  customizationOptions: string[];
  specifications: Record<string, string>;
  variants: ProductVariant[];
  materialSlugs: string[];
  featured: boolean;
  isPublished: boolean;
  heroImageUrl: string;
  supportsDoorInteraction?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  location: string;
  concept: string;
  description: string;
  areaSqFt: number | null;
  isDemoContent: boolean;
  featured: boolean;
  heroImageUrl: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  floorPlanUrl: string;
  galleryUrls: string[];
  materialSlugs: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  idealFor: string;
  heroImageUrl: string;
  sortOrder: number;
}

export interface EnquiryRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  productId?: string;
  productName?: string;
  selectedMaterial?: string;
  selectedColor?: string;
  message: string;
  source: string;
  status: "new" | "in_review" | "quoted" | "archived";
  createdAt: string;
  updatedAt: string;
}

export interface ConsultationRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  projectLocation: string;
  propertyType: string;
  requirements: string;
  estimatedBudget: string;
  preferredDate: string;
  additionalMessage: string;
  attachmentUrls: string[];
  whatsappOptIn: boolean;
  emailNotificationStatus: "sent" | "queued-log" | "skipped";
  status: "requested" | "confirmed" | "completed" | "cancelled";
  createdAt: string;
  updatedAt: string;
}

export interface MediaAssetRecord {
  id: string;
  fileName: string;
  mimeType: string;
  byteSize: number;
  publicUrl: string;
  kind: "image" | "model_3d" | "floor_plan" | "texture";
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  monogram: string;
  heroHeadline: string;
  heroSubheadline: string;
  aboutHeadline: string;
  aboutIntro: string;
  aboutPhilosophy: string;
  aboutCraftsmanship: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  studioAddress: string;
  instagramUrl: string;
  facebookUrl: string;
  pinterestUrl: string;
  updatedAt: string;
}

export interface ModelManifestEntry {
  key: CatalogueModelKey;
  productSlug: string;
  title: string;
  glbPath: string | null;
  compression: "none" | "draco" | "meshopt";
  isTemporaryProcedural: boolean;
  scale: [number, number, number];
  rotation: [number, number, number];
  supportedMaterials: string[];
  supportedInteractions: string[];
  notes: string;
}

export interface DatabaseSnapshot {
  categories: ProductCategory[];
  materials: MaterialItem[];
  products: ProductItem[];
  projects: ProjectItem[];
  services: ServiceItem[];
  enquiries: EnquiryRecord[];
  consultations: ConsultationRecord[];
  favourites: Record<string, string[]>;
  mediaAssets: MediaAssetRecord[];
  siteSettings: SiteSettings;
}
