import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { INITIAL_SEED } from "@/lib/data/seed";
import type {
  ConsultationRecord,
  DatabaseSnapshot,
  EnquiryRecord,
  MaterialItem,
  MediaAssetRecord,
  ProductItem,
  ProjectItem,
  SiteSettings,
} from "@/types/domain";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let writeQueue: Promise<void> = Promise.resolve();

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function ensureLocalDb(): Promise<DatabaseSnapshot> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<DatabaseSnapshot>;
    return {
      ...INITIAL_SEED,
      ...parsed,
      siteSettings: {
        ...INITIAL_SEED.siteSettings,
        ...(parsed.siteSettings ?? {}),
      },
    };
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify(INITIAL_SEED, null, 2), "utf8");
    return structuredClone(INITIAL_SEED);
  }
}

async function saveLocalDb(snapshot: DatabaseSnapshot): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${DB_FILE}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(snapshot, null, 2), "utf8");
  await fs.rename(tempFile, DB_FILE);
}

async function mutateDb<T>(mutator: (db: DatabaseSnapshot) => Promise<T> | T): Promise<T> {
  let result!: T;
  const next = writeQueue.then(async () => {
    const db = await ensureLocalDb();
    result = await mutator(db);
    await saveLocalDb(db);
  });
  writeQueue = next.catch(() => {});
  await next;
  return result;
}

export async function readSnapshot(): Promise<DatabaseSnapshot> {
  return ensureLocalDb();
}

export async function getPublicSettings(): Promise<SiteSettings> {
  const db = await ensureLocalDb();
  const s = db.siteSettings;
  return {
    ...s,
    contactEmail: process.env.NEXT_PUBLIC_STUDIO_EMAIL || s.contactEmail,
    contactPhone: process.env.NEXT_PUBLIC_STUDIO_PHONE || s.contactPhone,
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || s.whatsappNumber,
    instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL || s.instagramUrl,
    facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK_URL || s.facebookUrl,
    pinterestUrl: process.env.NEXT_PUBLIC_PINTEREST_URL || s.pinterestUrl,
  };
}

export async function createEnquiry(
  input: Omit<EnquiryRecord, "id" | "status" | "createdAt" | "updatedAt">
): Promise<EnquiryRecord> {
  const now = new Date().toISOString();
  const record: EnquiryRecord = {
    ...input,
    id: crypto.randomUUID(),
    status: "new",
    createdAt: now,
    updatedAt: now,
  };

  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("enquiries").insert({
      id: record.id,
      full_name: record.fullName,
      email: record.email,
      phone: record.phone,
      product_id: record.productId ?? null,
      product_name: record.productName ?? null,
      selected_material: record.selectedMaterial ?? null,
      selected_color: record.selectedColor ?? null,
      message: record.message,
      source: record.source,
      status: record.status,
    });
    if (error) {
      throw new Error(`Database error storing enquiry: ${error.message}`);
    }
  }

  await mutateDb((db) => {
    db.enquiries.unshift(record);
  });

  return record;
}

export async function createConsultation(
  input: Omit<ConsultationRecord, "id" | "status" | "createdAt" | "updatedAt">
): Promise<ConsultationRecord> {
  const now = new Date().toISOString();
  const record: ConsultationRecord = {
    ...input,
    id: crypto.randomUUID(),
    status: "requested",
    createdAt: now,
    updatedAt: now,
  };

  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("consultations").insert({
      id: record.id,
      full_name: record.fullName,
      phone: record.phone,
      email: record.email,
      project_location: record.projectLocation,
      property_type: record.propertyType,
      requirements: record.requirements,
      estimated_budget: record.estimatedBudget,
      preferred_date: record.preferredDate,
      additional_message: record.additionalMessage,
      attachment_urls: record.attachmentUrls,
      whatsapp_opt_in: record.whatsappOptIn,
      email_notification_status: record.emailNotificationStatus,
      status: record.status,
    });
    if (error) {
      throw new Error(`Database error storing consultation: ${error.message}`);
    }
  }

  await mutateDb((db) => {
    db.consultations.unshift(record);
  });

  return record;
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryRecord["status"]
): Promise<EnquiryRecord | null> {
  return mutateDb((db) => {
    const item = db.enquiries.find((e) => e.id === id);
    if (!item) return null;
    item.status = status;
    item.updatedAt = new Date().toISOString();
    return item;
  });
}

export async function updateConsultationStatus(
  id: string,
  status: ConsultationRecord["status"]
): Promise<ConsultationRecord | null> {
  return mutateDb((db) => {
    const item = db.consultations.find((c) => c.id === id);
    if (!item) return null;
    item.status = status;
    item.updatedAt = new Date().toISOString();
    return item;
  });
}

export async function toggleFavourite(
  sessionToken: string,
  productId: string
): Promise<string[]> {
  return mutateDb((db) => {
    const current = db.favourites[sessionToken] ?? [];
    const exists = current.includes(productId);
    const updated = exists
      ? current.filter((id) => id !== productId)
      : [...current, productId];
    db.favourites[sessionToken] = updated;
    return updated;
  });
}

export async function getFavourites(sessionToken: string): Promise<string[]> {
  const db = await ensureLocalDb();
  return db.favourites[sessionToken] ?? [];
}

export async function createProduct(input: {
  name: string;
  subtitle: string;
  categorySlug: string;
  modelKey: ProductItem["modelKey"];
  description: string;
  upholsterySummary: string;
  frameSummary: string;
  widthCm: number;
  depthCm: number;
  heightCm: number;
  heroImageUrl: string;
  featured: boolean;
  isPublished: boolean;
  materialSlugs: string[];
  customizationOptions: string[];
  specifications: Record<string, string>;
}): Promise<ProductItem> {
  return mutateDb((db) => {
    const cat = db.categories.find((c) => c.slug === input.categorySlug) ?? db.categories[0];
    const now = new Date().toISOString();
    const baseSlug = slugify(input.name) || "bespoke-piece";
    const uniqueSlug = db.products.some((p) => p.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    const firstMat =
      db.materials.find((m) => input.materialSlugs.includes(m.slug)) ?? db.materials[0];

    const product: ProductItem = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      slug: uniqueSlug,
      name: input.name,
      subtitle: input.subtitle || `${cat.name} — Bespoke Studio Edition`,
      categorySlug: cat.slug,
      categoryName: cat.name,
      catalogueChapter: null,
      modelKey: input.modelKey,
      description: input.description,
      upholsterySummary: input.upholsterySummary || "Tailored studio upholstery.",
      frameSummary: input.frameSummary || "Kiln-dried hardwood frame.",
      dimensionsCm: {
        width: input.widthCm,
        depth: input.depthCm,
        height: input.heightCm,
      },
      customizationOptions:
        input.customizationOptions.length > 0
          ? input.customizationOptions
          : ["Custom upholstery & timber finish", "Made-to-order dimensions"],
      specifications: input.specifications,
      variants: [
        {
          id: `var-${crypto.randomUUID().slice(0, 6)}`,
          name: firstMat?.name ?? "Signature Finish",
          colorHex: firstMat?.hexColor ?? "#795238",
          materialSlug: firstMat?.slug ?? "natural-walnut",
          isDefault: true,
        },
      ],
      materialSlugs: input.materialSlugs.length > 0 ? input.materialSlugs : ["natural-walnut"],
      featured: input.featured,
      isPublished: input.isPublished,
      heroImageUrl: input.heroImageUrl || "/images/products/accent-chair.svg",
      createdAt: now,
      updatedAt: now,
    };

    db.products.unshift(product);
    return product;
  });
}

export async function updateProduct(
  id: string,
  patch: Partial<ProductItem>
): Promise<ProductItem | null> {
  return mutateDb((db) => {
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const prev = db.products[idx];
    const cat = patch.categorySlug
      ? db.categories.find((c) => c.slug === patch.categorySlug)
      : undefined;
    const updated: ProductItem = {
      ...prev,
      ...patch,
      categoryName: cat ? cat.name : prev.categoryName,
      updatedAt: new Date().toISOString(),
    };
    db.products[idx] = updated;
    return updated;
  });
}

export async function deleteProduct(id: string): Promise<boolean> {
  return mutateDb((db) => {
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    return db.products.length < before;
  });
}

export async function createMaterial(input: {
  name: string;
  category: MaterialItem["category"];
  hexColor: string;
  roughness: number;
  metalness: number;
  description: string;
  origin: string;
  careNotes: string;
}): Promise<MaterialItem> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const baseSlug = slugify(input.name) || "material";
    const uniqueSlug = db.materials.some((m) => m.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    const item: MaterialItem = {
      id: `mat-${crypto.randomUUID().slice(0, 8)}`,
      slug: uniqueSlug,
      name: input.name,
      category: input.category,
      hexColor: input.hexColor,
      roughness: input.roughness,
      metalness: input.metalness,
      normalScale: 0.4,
      description: input.description,
      origin: input.origin,
      careNotes: input.careNotes,
      featured: true,
      createdAt: now,
      updatedAt: now,
    };
    db.materials.push(item);
    return item;
  });
}

export async function createProject(input: {
  title: string;
  category: string;
  location: string;
  concept: string;
  description: string;
  areaSqFt?: number | null;
  heroImageUrl: string;
  materialSlugs: string[];
  featured: boolean;
}): Promise<ProjectItem> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const baseSlug = slugify(input.title) || "project";
    const uniqueSlug = db.projects.some((p) => p.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    const project: ProjectItem = {
      id: `proj-${crypto.randomUUID().slice(0, 8)}`,
      slug: uniqueSlug,
      title: input.title,
      category: input.category,
      location: input.location,
      concept: input.concept,
      description: input.description,
      areaSqFt: input.areaSqFt ?? null,
      isDemoContent: false,
      featured: input.featured,
      heroImageUrl: input.heroImageUrl || "/images/projects/apartment-after.svg",
      beforeImageUrl: "/images/projects/apartment-before.svg",
      afterImageUrl: input.heroImageUrl || "/images/projects/apartment-after.svg",
      floorPlanUrl: "/images/projects/floorplan-apartment.svg",
      galleryUrls: [input.heroImageUrl || "/images/projects/apartment-after.svg"],
      materialSlugs: input.materialSlugs,
      createdAt: now,
      updatedAt: now,
    };
    db.projects.unshift(project);
    return project;
  });
}

export async function deleteProject(id: string): Promise<boolean> {
  return mutateDb((db) => {
    const before = db.projects.length;
    db.projects = db.projects.filter((p) => p.id !== id);
    return db.projects.length < before;
  });
}

export async function updateSiteSettings(
  patch: Partial<SiteSettings>
): Promise<SiteSettings> {
  return mutateDb((db) => {
    db.siteSettings = {
      ...db.siteSettings,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return db.siteSettings;
  });
}

export async function registerMediaAsset(
  asset: Omit<MediaAssetRecord, "id" | "createdAt">
): Promise<MediaAssetRecord> {
  return mutateDb((db) => {
    const record: MediaAssetRecord = {
      ...asset,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    db.mediaAssets.unshift(record);
    return record;
  });
}
