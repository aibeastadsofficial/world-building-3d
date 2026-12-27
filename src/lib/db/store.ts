import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { INITIAL_SEED } from "@/lib/data/seed";
import { hashPassword } from "@/lib/auth";
import type {
  AuditLogRecord,
  BlogPostRecord,
  ClientRecord,
  DatabaseSnapshot,
  EnquiryRecord,
  InvoiceRecord,
  LeadRecord,
  LeadStage,
  NotificationRecord,
  PaymentRecord,
  PortfolioItemRecord,
  ProjectMediaRecord,
  ProjectRecord,
  ServicePackageRecord,
  ServiceRecord,
  ShowreelVideoRecord,
  SupportTicketRecord,
  TestimonialRecord,
  UploadedDocumentRecord,
  UserRecord,
  UserRole,
  WebsiteSettings,
} from "@/types/domain";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let writeQueue: Promise<void> = Promise.resolve();

export function getSupabaseAdmin(): SupabaseClient | null {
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
      websiteSettings: {
        ...INITIAL_SEED.websiteSettings,
        ...(parsed.websiteSettings ?? {}),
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

function appendAudit(
  db: DatabaseSnapshot,
  actorEmail: string,
  actorRole: string,
  action: string,
  entityType: string,
  entityId: string,
  summary: string
) {
  const entry: AuditLogRecord = {
    id: crypto.randomUUID(),
    actorEmail,
    actorRole,
    action,
    entityType,
    entityId,
    summary,
    createdAt: new Date().toISOString(),
  };
  db.auditLogs.unshift(entry);
  db.auditLogs = db.auditLogs.slice(0, 300);
}

export async function readSnapshot(): Promise<DatabaseSnapshot> {
  return ensureLocalDb();
}

export async function getPublicSettings(): Promise<WebsiteSettings> {
  const db = await ensureLocalDb();
  const s = db.websiteSettings;
  return {
    ...s,
    contactEmail: process.env.NEXT_PUBLIC_AGENCY_EMAIL || s.contactEmail,
    contactPhone: process.env.NEXT_PUBLIC_AGENCY_PHONE || s.contactPhone,
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || s.whatsappNumber,
    instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL || s.instagramUrl,
    linkedinUrl: process.env.NEXT_PUBLIC_LINKEDIN_URL || s.linkedinUrl,
    xUrl: process.env.NEXT_PUBLIC_X_URL || s.xUrl,
    youtubeUrl: process.env.NEXT_PUBLIC_YOUTUBE_URL || s.youtubeUrl,
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || s.gaMeasurementId,
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || s.metaPixelId,
    gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION || s.gscVerification,
  };
}

export async function updateWebsiteSettings(
  patch: Partial<WebsiteSettings>,
  actorEmail: string
): Promise<WebsiteSettings> {
  return mutateDb((db) => {
    db.websiteSettings = {
      ...db.websiteSettings,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    appendAudit(db, actorEmail, "admin", "UPDATE", "website_settings", "default", "Updated website settings & CMS copy");
    return db.websiteSettings;
  });
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const db = await ensureLocalDb();
  return db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ?? null;
}

export async function createOrUpdateUser(
  input: {
    email: string;
    fullName: string;
    role: UserRole;
    password?: string;
    title?: string;
    isActive?: boolean;
  },
  actorEmail: string
): Promise<UserRecord> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const existing = db.users.find((u) => u.email.toLowerCase() === input.email.trim().toLowerCase());
    if (existing) {
      existing.fullName = input.fullName;
      existing.role = input.role;
      if (input.title !== undefined) existing.title = input.title;
      if (input.isActive !== undefined) existing.isActive = input.isActive;
      if (input.password) existing.passwordHash = hashPassword(input.password);
      existing.updatedAt = now;
      appendAudit(db, actorEmail, "admin", "UPDATE", "user", existing.id, `Updated user ${existing.email} (${existing.role})`);
      return existing;
    }
    const created: UserRecord = {
      id: crypto.randomUUID(),
      email: input.email.trim().toLowerCase(),
      fullName: input.fullName,
      role: input.role,
      passwordHash: hashPassword(input.password || crypto.randomBytes(12).toString("hex")),
      title: input.title || "",
      isActive: input.isActive ?? true,
      resetToken: null,
      resetTokenExpiresAt: null,
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(created);
    appendAudit(db, actorEmail, "admin", "CREATE", "user", created.id, `Created user ${created.email} (${created.role})`);
    return created;
  });
}

export async function createPasswordResetToken(email: string): Promise<string | null> {
  return mutateDb((db) => {
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) return null;
    const token = crypto.randomBytes(24).toString("hex");
    user.resetToken = token;
    user.resetTokenExpiresAt = new Date(Date.now() + 1000 * 60 * 30).toISOString();
    user.updatedAt = new Date().toISOString();
    return token;
  });
}

export async function resetPasswordWithToken(token: string, newPassword: string): Promise<boolean> {
  return mutateDb((db) => {
    const user = db.users.find(
      (u) =>
        u.resetToken === token &&
        u.resetTokenExpiresAt &&
        new Date(u.resetTokenExpiresAt).getTime() > Date.now()
    );
    if (!user) return false;
    user.passwordHash = hashPassword(newPassword);
    user.resetToken = null;
    user.resetTokenExpiresAt = null;
    user.updatedAt = new Date().toISOString();
    return true;
  });
}

export async function createEnquiryAndLead(
  input: Omit<EnquiryRecord, "id" | "status" | "createdAt">
): Promise<{ enquiry: EnquiryRecord; lead: LeadRecord }> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const enquiry: EnquiryRecord = {
      ...input,
      id: crypto.randomUUID(),
      status: "Converted to Lead",
      createdAt: now,
    };
    db.enquiries.unshift(enquiry);

    // Link uploaded docs to this enquiry
    for (const docId of input.uploadedDocumentIds) {
      const doc = db.uploadedDocuments.find((d) => d.id === docId);
      if (doc) doc.enquiryId = enquiry.id;
    }

    const lead: LeadRecord = {
      id: crypto.randomUUID(),
      enquiryId: enquiry.id,
      clientId: null,
      fullName: input.fullName,
      companyName: input.companyName,
      email: input.email,
      phone: input.phone,
      location: input.businessLocation,
      businessCategory: input.businessCategory,
      servicesRequested: input.requiredServices.length > 0 ? input.requiredServices : [input.kind],
      estimatedBudget: input.estimatedBudget,
      preferredTimeline: input.preferredTimeline,
      stage: "New Lead",
      assignedTo: "Unassigned",
      followUpDate: null,
      source: input.kind,
      notes: [
        {
          id: crypto.randomUUID(),
          author: "System",
          text: input.projectDescription,
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    db.leads.unshift(lead);

    const notif: NotificationRecord = {
      id: crypto.randomUUID(),
      audience: "admin",
      targetEmail: null,
      title: `New ${input.kind === "seo_audit" ? "SEO Audit" : "Project"} Enquiry — ${input.fullName}`,
      body: `${input.companyName || input.businessCategory || "Prospective Client"} requested ${(input.requiredServices || []).join(", ") || input.kind}.`,
      isRead: false,
      linkHref: "/admin",
      createdAt: now,
    };
    db.notifications.unshift(notif);

    return { enquiry, lead };
  });
}

export async function updateLead(
  id: string,
  patch: {
    stage?: LeadStage;
    assignedTo?: string;
    followUpDate?: string | null;
    note?: string;
  },
  actorEmail: string
): Promise<LeadRecord | null> {
  return mutateDb((db) => {
    const lead = db.leads.find((l) => l.id === id);
    if (!lead) return null;
    const now = new Date().toISOString();
    if (patch.stage) lead.stage = patch.stage;
    if (patch.assignedTo !== undefined) lead.assignedTo = patch.assignedTo;
    if (patch.followUpDate !== undefined) lead.followUpDate = patch.followUpDate;
    if (patch.note && patch.note.trim()) {
      lead.notes.unshift({
        id: crypto.randomUUID(),
        author: actorEmail,
        text: patch.note.trim(),
        createdAt: now,
      });
    }
    lead.updatedAt = now;

    // Auto-create client workspace when stage reaches Project Started if not already created
    if (lead.stage === "Project Started" && !lead.clientId) {
      let client = db.clients.find((c) => c.email.toLowerCase() === lead.email.toLowerCase());
      if (!client) {
        client = {
          id: crypto.randomUUID(),
          userId: null,
          fullName: lead.fullName,
          companyName: lead.companyName || lead.fullName,
          email: lead.email,
          phone: lead.phone,
          location: lead.location,
          industry: lead.businessCategory,
          notes: "Created automatically from CRM Lead pipeline.",
          createdAt: now,
          updatedAt: now,
        };
        db.clients.unshift(client);
      }
      lead.clientId = client.id;
    }

    appendAudit(db, actorEmail, "admin", "UPDATE", "lead", lead.id, `Updated lead ${lead.fullName} -> ${lead.stage}`);
    return lead;
  });
}

export async function registerUploadedDocument(
  input: Omit<UploadedDocumentRecord, "id" | "createdAt">
): Promise<UploadedDocumentRecord> {
  return mutateDb((db) => {
    const doc: UploadedDocumentRecord = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    db.uploadedDocuments.unshift(doc);
    return doc;
  });
}

export async function registerMediaAsset(
  input: Omit<ProjectMediaRecord, "id" | "createdAt">
): Promise<ProjectMediaRecord> {
  return mutateDb((db) => {
    const asset: ProjectMediaRecord = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    db.projectMedia.unshift(asset);
    return asset;
  });
}

export async function createPortfolioItem(
  input: Omit<PortfolioItemRecord, "id" | "slug" | "createdAt" | "updatedAt">,
  actorEmail: string
): Promise<PortfolioItemRecord> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    let baseSlug = slugify(input.title) || "project";
    if (db.portfolioItems.some((p) => p.slug === baseSlug)) {
      baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }
    const item: PortfolioItemRecord = {
      ...input,
      id: crypto.randomUUID(),
      slug: baseSlug,
      createdAt: now,
      updatedAt: now,
    };
    db.portfolioItems.unshift(item);
    appendAudit(db, actorEmail, "admin", "CREATE", "portfolio_item", item.id, `Created portfolio item ${item.title}`);
    return item;
  });
}

export async function updatePortfolioItem(
  id: string,
  patch: Partial<PortfolioItemRecord>,
  actorEmail: string
): Promise<PortfolioItemRecord | null> {
  return mutateDb((db) => {
    const item = db.portfolioItems.find((p) => p.id === id);
    if (!item) return null;
    Object.assign(item, patch, { updatedAt: new Date().toISOString() });
    appendAudit(db, actorEmail, "admin", "UPDATE", "portfolio_item", item.id, `Updated portfolio item ${item.title}`);
    return item;
  });
}

export async function deletePortfolioItem(id: string, actorEmail: string): Promise<boolean> {
  return mutateDb((db) => {
    const prev = db.portfolioItems.length;
    db.portfolioItems = db.portfolioItems.filter((p) => p.id !== id);
    if (db.portfolioItems.length < prev) {
      appendAudit(db, actorEmail, "admin", "DELETE", "portfolio_item", id, `Deleted portfolio item ${id}`);
      return true;
    }
    return false;
  });
}

export async function updateServicePackage(
  id: string,
  patch: Partial<ServicePackageRecord>,
  actorEmail: string
): Promise<ServicePackageRecord | null> {
  return mutateDb((db) => {
    const pkg = db.servicePackages.find((p) => p.id === id);
    if (!pkg) return null;
    Object.assign(pkg, patch, { updatedAt: new Date().toISOString() });
    appendAudit(db, actorEmail, "admin", "UPDATE", "service_package", pkg.id, `Updated package ${pkg.name}`);
    return pkg;
  });
}

export async function updateService(
  id: string,
  patch: Partial<ServiceRecord>,
  actorEmail: string
): Promise<ServiceRecord | null> {
  return mutateDb((db) => {
    const srv = db.services.find((s) => s.id === id);
    if (!srv) return null;
    Object.assign(srv, patch, { updatedAt: new Date().toISOString() });
    appendAudit(db, actorEmail, "admin", "UPDATE", "service", srv.id, `Updated service ${srv.title}`);
    return srv;
  });
}

export async function createBlogPost(
  input: Omit<BlogPostRecord, "id" | "slug" | "publishedAt" | "updatedAt">,
  actorEmail: string
): Promise<BlogPostRecord> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    let baseSlug = slugify(input.title) || "article";
    if (db.blogPosts.some((b) => b.slug === baseSlug)) {
      baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }
    const post: BlogPostRecord = {
      ...input,
      id: crypto.randomUUID(),
      slug: baseSlug,
      publishedAt: now,
      updatedAt: now,
    };
    db.blogPosts.unshift(post);
    appendAudit(db, actorEmail, "admin", "CREATE", "blog_post", post.id, `Published article ${post.title}`);
    return post;
  });
}

export async function deleteBlogPost(id: string, actorEmail: string): Promise<boolean> {
  return mutateDb((db) => {
    const before = db.blogPosts.length;
    db.blogPosts = db.blogPosts.filter((b) => b.id !== id);
    if (db.blogPosts.length < before) {
      appendAudit(db, actorEmail, "admin", "DELETE", "blog_post", id, `Deleted article ${id}`);
      return true;
    }
    return false;
  });
}

export async function createOrActivateShowreel(
  input: Omit<ShowreelVideoRecord, "id" | "createdAt" | "updatedAt">,
  actorEmail: string
): Promise<ShowreelVideoRecord> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    if (input.isActive) {
      db.showreelVideos.forEach((v) => {
        v.isActive = false;
      });
    }
    const video: ShowreelVideoRecord = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    db.showreelVideos.unshift(video);
    appendAudit(db, actorEmail, "admin", "CREATE", "showreel_video", video.id, `Uploaded showreel ${video.title}`);
    return video;
  });
}

export async function createTestimonial(
  input: Omit<TestimonialRecord, "id" | "createdAt">,
  actorEmail: string
): Promise<TestimonialRecord> {
  return mutateDb((db) => {
    const rec: TestimonialRecord = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    db.testimonials.unshift(rec);
    appendAudit(db, actorEmail, "admin", "CREATE", "testimonial", rec.id, `Added testimonial from ${rec.companyName}`);
    return rec;
  });
}

export async function deleteTestimonial(id: string, actorEmail: string): Promise<boolean> {
  return mutateDb((db) => {
    const before = db.testimonials.length;
    db.testimonials = db.testimonials.filter((t) => t.id !== id);
    if (db.testimonials.length < before) {
      appendAudit(db, actorEmail, "admin", "DELETE", "testimonial", id, `Removed testimonial ${id}`);
      return true;
    }
    return false;
  });
}

export async function createClientProject(
  input: {
    clientEmail: string;
    clientName: string;
    companyName: string;
    title: string;
    serviceTrack: string;
    previewUrl?: string;
    summary?: string;
  },
  actorEmail: string
): Promise<ProjectRecord> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    let client = db.clients.find((c) => c.email.toLowerCase() === input.clientEmail.toLowerCase());
    if (!client) {
      client = {
        id: crypto.randomUUID(),
        userId: null,
        fullName: input.clientName,
        companyName: input.companyName,
        email: input.clientEmail.toLowerCase(),
        phone: "",
        location: "",
        industry: "",
        notes: "",
        createdAt: now,
        updatedAt: now,
      };
      db.clients.unshift(client);
    }

    const projectId = crypto.randomUUID();
    const project: ProjectRecord = {
      id: projectId,
      clientId: client.id,
      clientEmail: client.email,
      clientName: input.clientName,
      companyName: input.companyName,
      title: input.title,
      serviceTrack: input.serviceTrack,
      status: "Discovery",
      progressPercent: 15,
      previewUrl: input.previewUrl || "",
      summary: input.summary || "",
      milestones: [
        {
          id: crypto.randomUUID(),
          projectId,
          title: "Discovery & Architecture",
          description: "Scope confirmation and technical blueprint.",
          status: "In Progress",
          dueDate: null,
          sortOrder: 1,
        },
        {
          id: crypto.randomUUID(),
          projectId,
          title: "Design & 3D Prototype",
          description: "Visual direction, interactive screens, and review.",
          status: "Pending",
          dueDate: null,
          sortOrder: 2,
        },
        {
          id: crypto.randomUUID(),
          projectId,
          title: "Engineering & Launch",
          description: "Production build, QA, and deployment.",
          status: "Pending",
          dueDate: null,
          sortOrder: 3,
        },
      ],
      feedback: [],
      createdAt: now,
      updatedAt: now,
    };
    db.projects.unshift(project);
    appendAudit(db, actorEmail, "admin", "CREATE", "project", project.id, `Created client project ${project.title}`);
    return project;
  });
}

export async function updateProjectMilestoneOrFeedback(
  projectId: string,
  options: {
    status?: ProjectRecord["status"];
    progressPercent?: number;
    previewUrl?: string;
    milestoneId?: string;
    milestoneStatus?: "Pending" | "In Progress" | "Review Ready" | "Approved";
    feedbackAuthor?: string;
    feedbackRole?: "client" | "team";
    feedbackMessage?: string;
  }
): Promise<ProjectRecord | null> {
  return mutateDb((db) => {
    const project = db.projects.find((p) => p.id === projectId);
    if (!project) return null;
    const now = new Date().toISOString();
    if (options.status) project.status = options.status;
    if (options.progressPercent !== undefined) project.progressPercent = options.progressPercent;
    if (options.previewUrl !== undefined) project.previewUrl = options.previewUrl;
    if (options.milestoneId && options.milestoneStatus) {
      const m = project.milestones.find((ms) => ms.id === options.milestoneId);
      if (m) m.status = options.milestoneStatus;
    }
    if (options.feedbackMessage && options.feedbackAuthor) {
      project.feedback.unshift({
        id: crypto.randomUUID(),
        projectId,
        authorName: options.feedbackAuthor,
        authorRole: options.feedbackRole || "client",
        message: options.feedbackMessage,
        createdAt: now,
      });
    }
    project.updatedAt = now;
    return project;
  });
}

export async function createInvoice(
  input: Omit<InvoiceRecord, "id" | "invoiceNumber" | "issuedAt">,
  actorEmail: string
): Promise<InvoiceRecord> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const inv: InvoiceRecord = {
      ...input,
      id: crypto.randomUUID(),
      invoiceNumber: `WB-${new Date().getFullYear()}-${String(db.invoices.length + 101)}`,
      issuedAt: now,
    };
    db.invoices.unshift(inv);
    appendAudit(db, actorEmail, "admin", "CREATE", "invoice", inv.id, `Issued invoice ${inv.invoiceNumber}`);
    return inv;
  });
}

export async function recordPayment(
  input: Omit<PaymentRecord, "id" | "paidAt">,
  actorEmail: string
): Promise<PaymentRecord> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const payment: PaymentRecord = {
      ...input,
      id: crypto.randomUUID(),
      paidAt: now,
    };
    db.payments.unshift(payment);
    const inv = db.invoices.find((i) => i.id === input.invoiceId);
    if (inv && input.status === "Captured") inv.status = "Paid";
    appendAudit(db, actorEmail, "admin", "CREATE", "payment", payment.id, `Recorded ${input.provider} payment ${payment.transactionRef}`);
    return payment;
  });
}

export async function createSupportTicket(
  input: {
    clientId: string;
    clientEmail: string;
    projectId?: string | null;
    subject: string;
    priority: "Normal" | "High" | "Urgent";
    senderName: string;
    body: string;
  }
): Promise<SupportTicketRecord> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const ticket: SupportTicketRecord = {
      id: crypto.randomUUID(),
      clientId: input.clientId,
      clientEmail: input.clientEmail,
      projectId: input.projectId ?? null,
      subject: input.subject,
      priority: input.priority,
      status: "Open",
      messages: [
        {
          id: crypto.randomUUID(),
          sender: input.senderName,
          role: "client",
          body: input.body,
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    db.supportTickets.unshift(ticket);
    db.notifications.unshift({
      id: crypto.randomUUID(),
      audience: "admin",
      targetEmail: null,
      title: `New Support Ticket: ${input.subject}`,
      body: `From ${input.clientEmail} (${input.priority})`,
      isRead: false,
      linkHref: "/admin",
      createdAt: now,
    });
    return ticket;
  });
}

export async function replySupportTicket(
  ticketId: string,
  senderName: string,
  role: "client" | "team",
  body: string,
  status?: "Open" | "In Progress" | "Resolved"
): Promise<SupportTicketRecord | null> {
  return mutateDb((db) => {
    const t = db.supportTickets.find((x) => x.id === ticketId);
    if (!t) return null;
    const now = new Date().toISOString();
    t.messages.push({
      id: crypto.randomUUID(),
      sender: senderName,
      role,
      body,
      createdAt: now,
    });
    if (status) t.status = status;
    t.updatedAt = now;
    return t;
  });
}

export async function markNotificationsRead(audience: "admin" | "client", email?: string) {
  return mutateDb((db) => {
    db.notifications.forEach((n) => {
      if (n.audience === audience && (!email || n.targetEmail === email)) {
        n.isRead = true;
      }
    });
  });
}
