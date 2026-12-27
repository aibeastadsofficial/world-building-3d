import { z } from "zod";
import { LEAD_STAGES, PORTFOLIO_CATEGORIES } from "@/types/domain";

export const enquirySchema = z.object({
  kind: z.enum(["project_builder", "contact", "seo_audit", "package_quote"]).default("project_builder"),
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  companyName: z.string().trim().max(160).optional().default(""),
  email: z.string().trim().email("Valid email address is required").max(160),
  phone: z.string().trim().min(6, "Valid phone number is required").max(40),
  businessLocation: z.string().trim().max(160).optional().default(""),
  businessCategory: z.string().trim().max(120).optional().default("General"),
  requiredServices: z.array(z.string().trim()).max(15).optional().default([]),
  websiteType: z.string().trim().max(120).optional().default(""),
  designPreference: z.enum(["2D", "3D", "Hybrid 2D + 3D"]).optional().default("Hybrid 2D + 3D"),
  pageCountRange: z.string().trim().max(80).optional().default(""),
  ecommerceRequirements: z.string().trim().max(1000).optional().default(""),
  marketingRequirements: z.string().trim().max(1000).optional().default(""),
  seoRequirements: z.string().trim().max(1000).optional().default(""),
  estimatedBudget: z.string().trim().max(120).optional().default("To be discussed"),
  preferredTimeline: z.string().trim().max(120).optional().default("Flexible"),
  referenceUrls: z.array(z.string().trim().max(400)).max(10).optional().default([]),
  uploadedDocumentIds: z.array(z.string().trim()).max(10).optional().default([]),
  projectDescription: z.string().trim().min(5, "Please describe your goals or requirements").max(4000),
});

export const leadUpdateSchema = z.object({
  stage: z.enum(LEAD_STAGES as [string, ...string[]]).optional(),
  assignedTo: z.string().trim().max(120).optional(),
  followUpDate: z.string().nullable().optional(),
  note: z.string().trim().max(1500).optional(),
});

export const portfolioCreateSchema = z.object({
  title: z.string().trim().min(2).max(180),
  industry: z.enum(PORTFOLIO_CATEGORIES as [string, ...string[]]),
  isConceptDemo: z.boolean().optional().default(false),
  featured: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
  shortDescription: z.string().trim().min(10).max(500),
  clientRequirements: z.string().trim().min(5).max(2000),
  designApproach: z.string().trim().min(5).max(2000),
  techStack: z.array(z.string().trim()).optional().default([]),
  servicesProvided: z.array(z.string().trim()).optional().default([]),
  caseStudyBody: z.string().trim().min(10).max(8000),
  desktopPreviewUrl: z.string().trim().optional().default(""),
  mobilePreviewUrl: z.string().trim().optional().default(""),
  walkthroughVideoUrl: z.string().trim().optional().default(""),
  liveWebsiteUrl: z.string().trim().optional().default(""),
  beforeImageUrl: z.string().trim().optional().default(""),
  afterImageUrl: z.string().trim().optional().default(""),
  verifiedResults: z.array(z.string().trim()).optional().default([]),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().default("#2563FF"),
  sceneTheme: z
    .enum(["real-estate", "luxury", "commerce", "ai-tech", "hospitality", "corporate"])
    .optional()
    .default("ai-tech"),
});

export const packageUpdateSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(2).max(140).optional(),
  summary: z.string().trim().max(500).optional(),
  configuredPrice: z.string().trim().max(80).nullable().optional(),
  billingCycle: z.string().trim().max(80).optional(),
  deliveryEstimate: z.string().trim().max(80).optional(),
  features: z.array(z.string().trim()).optional(),
  highlighted: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const blogCreateSchema = z.object({
  title: z.string().trim().min(4).max(200),
  category: z.string().trim().min(2).max(80),
  excerpt: z.string().trim().min(10).max(600),
  content: z.string().trim().min(20).max(20000),
  authorName: z.string().trim().min(2).max(120).default("WORLD BUILDERS Editorial"),
  coverImageUrl: z.string().trim().optional().default(""),
  readTimeMinutes: z.coerce.number().int().min(1).max(60).default(5),
  seoTitle: z.string().trim().max(200).optional().default(""),
  seoDescription: z.string().trim().max(400).optional().default(""),
  isPublished: z.boolean().optional().default(true),
});

export const testimonialCreateSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  companyName: z.string().trim().min(2).max(160),
  roleTitle: z.string().trim().max(120).optional().default(""),
  avatarUrl: z.string().trim().optional().default(""),
  quote: z.string().trim().min(10).max(1500),
  videoUrl: z.string().trim().optional().default(""),
  projectSlug: z.string().trim().optional().default(""),
  verifiedOutcome: z.string().trim().max(240).optional().default(""),
  isApproved: z.boolean().optional().default(true),
  isPublished: z.boolean().optional().default(true),
});

export const supportTicketCreateSchema = z.object({
  projectId: z.string().trim().nullable().optional(),
  subject: z.string().trim().min(3).max(200),
  priority: z.enum(["Normal", "High", "Urgent"]).default("Normal"),
  message: z.string().trim().min(5).max(3000),
});
