export type UserRole = "super_admin" | "admin" | "strategist" | "developer" | "client";

export interface UserRecord {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  passwordHash: string;
  title?: string;
  avatarUrl?: string;
  isActive: boolean;
  resetToken?: string | null;
  resetTokenExpiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RolePermissionRecord {
  id: string;
  role: UserRole;
  label: string;
  permissions: string[];
  updatedAt: string;
}

export interface ClientRecord {
  id: string;
  userId?: string | null;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  location: string;
  industry: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type LeadStage =
  | "New Lead"
  | "Contacted"
  | "Requirement Collected"
  | "Proposal Sent"
  | "Negotiation"
  | "Payment Received"
  | "Project Started"
  | "Completed";

export const LEAD_STAGES: LeadStage[] = [
  "New Lead",
  "Contacted",
  "Requirement Collected",
  "Proposal Sent",
  "Negotiation",
  "Payment Received",
  "Project Started",
  "Completed",
];

export interface LeadNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface LeadRecord {
  id: string;
  enquiryId?: string | null;
  clientId?: string | null;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  location: string;
  businessCategory: string;
  servicesRequested: string[];
  estimatedBudget: string;
  preferredTimeline: string;
  stage: LeadStage;
  assignedTo: string;
  followUpDate: string | null;
  source: string;
  notes: LeadNote[];
  createdAt: string;
  updatedAt: string;
}

export interface ServiceRecord {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  heroHeadline: string;
  heroDescription: string;
  description: string;
  sceneKey:
    | "website-development"
    | "ecommerce-development"
    | "digital-marketing"
    | "seo"
    | "social-media-marketing"
    | "branding-creative";
  deliverables: string[];
  capabilities: { title: string; detail: string }[];
  processHighlights: string[];
  ctaLabel: string;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: string;
}

export type PackageCategory =
  | "Website Development"
  | "E-commerce"
  | "Digital Marketing"
  | "SEO";

export interface ServicePackageRecord {
  id: string;
  slug: string;
  category: PackageCategory;
  name: string;
  summary: string;
  /** Null or empty means "Custom Quote — Configure in Admin". Never fabricate pricing. */
  configuredPrice: string | null;
  billingCycle: string;
  deliveryEstimate: string;
  features: string[];
  highlighted: boolean;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: string;
}

export type PortfolioCategory =
  | "Real Estate"
  | "Jewellery"
  | "Fashion and Clothing"
  | "Restaurants"
  | "Hospitals"
  | "Education"
  | "Interior Design"
  | "Architecture"
  | "Automobile"
  | "E-commerce"
  | "Technology"
  | "Artificial Intelligence"
  | "Corporate Businesses"
  | "Digital Marketing";

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  "Real Estate",
  "Jewellery",
  "Fashion and Clothing",
  "Restaurants",
  "Hospitals",
  "Education",
  "Interior Design",
  "Architecture",
  "Automobile",
  "E-commerce",
  "Technology",
  "Artificial Intelligence",
  "Corporate Businesses",
  "Digital Marketing",
];

export interface PortfolioItemRecord {
  id: string;
  slug: string;
  title: string;
  industry: PortfolioCategory;
  isConceptDemo: boolean;
  featured: boolean;
  isPublished: boolean;
  shortDescription: string;
  clientRequirements: string;
  designApproach: string;
  techStack: string[];
  servicesProvided: string[];
  caseStudyBody: string;
  desktopPreviewUrl: string;
  mobilePreviewUrl: string;
  walkthroughVideoUrl: string;
  liveWebsiteUrl: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  verifiedResults: string[];
  accentColor: string;
  sceneTheme: "real-estate" | "luxury" | "commerce" | "ai-tech" | "hospitality" | "corporate";
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMilestoneRecord {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: "Pending" | "In Progress" | "Review Ready" | "Approved";
  dueDate: string | null;
  sortOrder: number;
}

export interface ProjectFeedbackRecord {
  id: string;
  projectId: string;
  authorName: string;
  authorRole: "client" | "team";
  message: string;
  previewUrl?: string;
  createdAt: string;
}

export interface ProjectRecord {
  id: string;
  clientId: string;
  clientEmail: string;
  clientName: string;
  companyName: string;
  title: string;
  serviceTrack: string;
  status: "Discovery" | "Strategy" | "Design" | "Development" | "QA & Launch" | "Growth";
  progressPercent: number;
  previewUrl: string;
  summary: string;
  milestones: ProjectMilestoneRecord[];
  feedback: ProjectFeedbackRecord[];
  isConceptSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMediaRecord {
  id: string;
  projectId?: string | null;
  fileName: string;
  mimeType: string;
  byteSize: number;
  publicUrl: string;
  kind: "image" | "video" | "document" | "model_3d";
  uploadedBy: string;
  createdAt: string;
}

export interface ShowreelChapter {
  startSec: number;
  endSec: number;
  title: string;
  caption: string;
}

export interface ShowreelVideoRecord {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  posterUrl: string;
  captionsUrl: string;
  durationSeconds: number;
  isWebglDemo: boolean;
  isActive: boolean;
  chapters: ShowreelChapter[];
  createdAt: string;
  updatedAt: string;
}

export interface TestimonialRecord {
  id: string;
  clientName: string;
  companyName: string;
  roleTitle: string;
  avatarUrl: string;
  quote: string;
  videoUrl: string;
  projectSlug: string;
  verifiedOutcome: string;
  isApproved: boolean;
  isPublished: boolean;
  createdAt: string;
}

export interface EnquiryRecord {
  id: string;
  kind: "project_builder" | "contact" | "seo_audit" | "package_quote";
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  businessLocation: string;
  businessCategory: string;
  requiredServices: string[];
  websiteType: string;
  designPreference: "2D" | "3D" | "Hybrid 2D + 3D";
  pageCountRange: string;
  ecommerceRequirements: string;
  marketingRequirements: string;
  seoRequirements: string;
  estimatedBudget: string;
  preferredTimeline: string;
  referenceUrls: string[];
  uploadedDocumentIds: string[];
  projectDescription: string;
  status: "New" | "Reviewed" | "Converted to Lead" | "Archived";
  createdAt: string;
}

export interface UploadedDocumentRecord {
  id: string;
  ownerEmail: string;
  projectId?: string | null;
  enquiryId?: string | null;
  category: "brochure" | "logo" | "reference" | "project_doc" | "deliverable";
  fileName: string;
  mimeType: string;
  byteSize: number;
  publicUrl: string;
  createdAt: string;
}

export interface BlogPostRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  authorName: string;
  coverImageUrl: string;
  readTimeMinutes: number;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
  publishedAt: string;
  updatedAt: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  clientId: string;
  clientEmail: string;
  projectId?: string | null;
  title: string;
  currency: string;
  amount: number;
  status: "Draft" | "Issued" | "Paid" | "Overdue";
  dueDate: string;
  issuedAt: string;
  notes: string;
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  clientEmail: string;
  amount: number;
  currency: string;
  provider: "Razorpay" | "Stripe" | "Bank Transfer" | "Manual";
  transactionRef: string;
  status: "Pending" | "Captured" | "Failed";
  paidAt: string;
}

export interface SupportTicketRecord {
  id: string;
  clientId: string;
  clientEmail: string;
  projectId?: string | null;
  subject: string;
  priority: "Normal" | "High" | "Urgent";
  status: "Open" | "In Progress" | "Resolved";
  messages: {
    id: string;
    sender: string;
    role: "client" | "team";
    body: string;
    createdAt: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificationRecord {
  id: string;
  audience: "admin" | "client";
  targetEmail?: string | null;
  title: string;
  body: string;
  isRead: boolean;
  linkHref: string;
  createdAt: string;
}

export interface TeamMemberSlot {
  id: string;
  name: string;
  role: string;
  specialty: string;
}

export interface CompanyMilestoneSlot {
  id: string;
  period: string;
  title: string;
  summary: string;
}

export interface WebsiteSettings {
  companyName: string;
  primaryTagline: string;
  secondaryTagline: string;
  brandDescription: string;
  heroHeadline: string;
  heroDescription: string;
  aboutMission: string;
  aboutVision: string;
  designPhilosophy: string;
  developmentApproach: string;
  growthStrategy: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  officeAddress: string;
  instagramUrl: string;
  linkedinUrl: string;
  xUrl: string;
  youtubeUrl: string;
  gaMeasurementId: string;
  metaPixelId: string;
  gscVerification: string;
  teamMembers: TeamMemberSlot[];
  milestones: CompanyMilestoneSlot[];
  updatedAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface DatabaseSnapshot {
  users: UserRecord[];
  rolesPermissions: RolePermissionRecord[];
  clients: ClientRecord[];
  leads: LeadRecord[];
  services: ServiceRecord[];
  servicePackages: ServicePackageRecord[];
  portfolioItems: PortfolioItemRecord[];
  projects: ProjectRecord[];
  projectMedia: ProjectMediaRecord[];
  showreelVideos: ShowreelVideoRecord[];
  testimonials: TestimonialRecord[];
  enquiries: EnquiryRecord[];
  uploadedDocuments: UploadedDocumentRecord[];
  blogPosts: BlogPostRecord[];
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
  supportTickets: SupportTicketRecord[];
  notifications: NotificationRecord[];
  websiteSettings: WebsiteSettings;
  auditLogs: AuditLogRecord[];
}
