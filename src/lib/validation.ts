import { z } from "zod";

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z.string().trim().min(6, "Please enter a valid phone number").max(40),
  productId: z.string().trim().optional(),
  productName: z.string().trim().max(160).optional(),
  selectedMaterial: z.string().trim().max(120).optional(),
  selectedColor: z.string().trim().max(120).optional(),
  message: z.string().trim().min(5, "Please share a short note about your requirement").max(2000),
  source: z.string().trim().max(80).default("website"),
});

export const consultationSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  phone: z.string().trim().min(6, "Phone number is required").max(40),
  email: z.string().trim().email("Valid email address is required").max(160),
  projectLocation: z.string().trim().min(2, "Project location is required").max(160),
  propertyType: z.string().trim().min(2, "Property type is required").max(80),
  requirements: z.string().trim().min(5, "Please outline your interior design requirements").max(2000),
  estimatedBudget: z.string().trim().min(2, "Please select an estimated budget").max(80),
  preferredDate: z.string().trim().min(4, "Please choose a preferred consultation date").max(40),
  additionalMessage: z.string().trim().max(2000).optional().default(""),
  attachmentUrls: z.array(z.string().trim()).max(6).optional().default([]),
  whatsappOptIn: z.boolean().optional().default(false),
});

export const productCreateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().max(220).optional().default(""),
  categorySlug: z.string().trim().min(1),
  modelKey: z.enum([
    "accent-chair",
    "living-room",
    "walnut-sideboard",
    "olive-sectional",
    "lounge-chair",
    "dining-table",
    "bed-frame",
    "wardrobe",
    "floor-lamp",
    "coffee-table",
    "decor-vessels",
  ]).default("accent-chair"),
  description: z.string().trim().min(10).max(3000),
  upholsterySummary: z.string().trim().max(500).optional().default(""),
  frameSummary: z.string().trim().max(500).optional().default(""),
  widthCm: z.coerce.number().min(1).max(2000).default(90),
  depthCm: z.coerce.number().min(1).max(2000).default(85),
  heightCm: z.coerce.number().min(1).max(2000).default(80),
  heroImageUrl: z.string().trim().optional().default("/images/products/accent-chair.svg"),
  featured: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
  materialSlugs: z.array(z.string()).optional().default(["natural-walnut"]),
  customizationOptions: z.array(z.string()).optional().default([]),
  specifications: z.record(z.string()).optional().default({}),
});

export const materialCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.enum(["wood", "stone", "leather", "fabric", "weave", "metal", "laminate"]),
  hexColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Valid 6-digit hex color required"),
  roughness: z.coerce.number().min(0).max(1).default(0.5),
  metalness: z.coerce.number().min(0).max(1).default(0.05),
  description: z.string().trim().min(5).max(800),
  origin: z.string().trim().max(160).optional().default("Studio Reserve"),
  careNotes: z.string().trim().max(300).optional().default(""),
});

export const projectCreateSchema = z.object({
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(100),
  location: z.string().trim().min(2).max(160),
  concept: z.string().trim().min(5).max(600),
  description: z.string().trim().min(10).max(3000),
  areaSqFt: z.coerce.number().int().positive().nullable().optional(),
  heroImageUrl: z.string().trim().optional().default("/images/projects/apartment-after.svg"),
  materialSlugs: z.array(z.string()).optional().default([]),
  featured: z.boolean().optional().default(false),
});

export const siteSettingsUpdateSchema = z.object({
  brandName: z.string().trim().min(2).max(120).optional(),
  monogram: z.string().trim().min(1).max(6).optional(),
  heroHeadline: z.string().trim().min(2).max(180).optional(),
  heroSubheadline: z.string().trim().min(2).max(400).optional(),
  aboutHeadline: z.string().trim().min(2).max(180).optional(),
  aboutIntro: z.string().trim().min(2).max(1200).optional(),
  aboutPhilosophy: z.string().trim().min(2).max(1200).optional(),
  aboutCraftsmanship: z.string().trim().max(1200).optional(),
  contactEmail: z.string().trim().max(160).optional(),
  contactPhone: z.string().trim().max(60).optional(),
  whatsappNumber: z.string().trim().max(40).optional(),
  studioAddress: z.string().trim().max(300).optional(),
  instagramUrl: z.string().trim().max(300).optional(),
  facebookUrl: z.string().trim().max(300).optional(),
  pinterestUrl: z.string().trim().max(300).optional(),
});
