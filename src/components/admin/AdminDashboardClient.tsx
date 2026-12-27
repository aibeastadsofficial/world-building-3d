"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Download,
  FileUp,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import {
  LEAD_STAGES,
  PORTFOLIO_CATEGORIES,
  type AuditLogRecord,
  type BlogPostRecord,
  type ClientRecord,
  type EnquiryRecord,
  type InvoiceRecord,
  type LeadRecord,
  type LeadStage,
  type NotificationRecord,
  type PaymentRecord,
  type PortfolioItemRecord,
  type ProjectMediaRecord,
  type ProjectRecord,
  type ServicePackageRecord,
  type ServiceRecord,
  type ShowreelVideoRecord,
  type SupportTicketRecord,
  type TestimonialRecord,
  type UserRole,
  type WebsiteSettings,
} from "@/types/domain";
import type { SessionPayload } from "@/lib/auth";

interface AdminOverviewData {
  session: SessionPayload;
  users: {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
    title?: string;
    isActive: boolean;
  }[];
  clients: ClientRecord[];
  leads: LeadRecord[];
  enquiries: EnquiryRecord[];
  services: ServiceRecord[];
  servicePackages: ServicePackageRecord[];
  portfolioItems: PortfolioItemRecord[];
  projects: ProjectRecord[];
  projectMedia: ProjectMediaRecord[];
  showreelVideos: ShowreelVideoRecord[];
  testimonials: TestimonialRecord[];
  blogPosts: BlogPostRecord[];
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
  supportTickets: SupportTicketRecord[];
  notifications: NotificationRecord[];
  websiteSettings: WebsiteSettings;
  auditLogs: AuditLogRecord[];
}

type TabKey =
  | "overview"
  | "leads"
  | "portfolio"
  | "pricing"
  | "cms"
  | "showreel"
  | "blog"
  | "operations";

export function AdminDashboardClient({ initialSession }: { initialSession: SessionPayload }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Lead note input
  const [leadNotes, setLeadNotes] = useState<Record<string, string>>({});

  // Portfolio form
  const [pfTitle, setPfTitle] = useState("");
  const [pfIndustry, setPfIndustry] = useState<string>(PORTFOLIO_CATEGORIES[0]);
  const [pfConcept, setPfConcept] = useState(false);
  const [pfShort, setPfShort] = useState("");
  const [pfTech, setPfTech] = useState("Next.js, Three.js, TypeScript");
  const [pfLiveUrl, setPfLiveUrl] = useState("");

  // Package price edits
  const [pkgPrices, setPkgPrices] = useState<Record<string, string>>({});

  // CMS settings draft
  const [settingsDraft, setSettingsDraft] = useState<WebsiteSettings | null>(null);

  // Showreel form
  const [reelTitle, setReelTitle] = useState("");
  const [reelUrl, setReelUrl] = useState("");
  const [reelPoster, setReelPoster] = useState("");

  // Blog form
  const [blogTitle, setBlogTitle] = useState("");
  const [blogCat, setBlogCat] = useState("Digital Strategy");
  const [blogExcerpt, setBlogExcerpt] = useState("");
  const [blogContent, setBlogContent] = useState("");

  // Testimonial form
  const [testClient, setTestClient] = useState("");
  const [testCompany, setTestCompany] = useState("");
  const [testQuote, setTestQuote] = useState("");
  const [testOutcome, setTestOutcome] = useState("");

  // Project / Invoice / Staff forms
  const [prjClientEmail, setPrjClientEmail] = useState("");
  const [prjClientName, setPrjClientName] = useState("");
  const [prjCompany, setPrjCompany] = useState("");
  const [prjTitle, setPrjTitle] = useState("");
  const [invClientEmail, setInvClientEmail] = useState("");
  const [invTitle, setInvTitle] = useState("");
  const [invAmount, setInvAmount] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffName, setStaffName] = useState("");
  const [staffRole, setStaffRole] = useState<UserRole>("strategist");
  const [staffPassword, setStaffPassword] = useState("");
  const [ticketReply, setTicketReply] = useState<Record<string, string>>({});

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.status === 401) {
      router.push("/admin/login");
      return;
    }
    const json = (await res.json()) as AdminOverviewData;
    setData(json);
    setSettingsDraft(json.websiteSettings);
    const prices: Record<string, string> = {};
    json.servicePackages.forEach((p) => {
      prices[p.id] = p.configuredPrice ?? "";
    });
    setPkgPrices(prices);
  }, [router]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const notify = (msg: string) => {
    setError("");
    setNotice(msg);
    setTimeout(() => setNotice(""), 4000);
  };

  const logout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  const updateLeadRow = async (
    id: string,
    patch: { stage?: LeadStage; assignedTo?: string; followUpDate?: string | null; note?: string }
  ) => {
    const res = await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      setLeadNotes((p) => ({ ...p, [id]: "" }));
      notify("Lead pipeline updated.");
      await loadOverview();
    }
  };

  const createPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: pfTitle,
        industry: pfIndustry,
        isConceptDemo: pfConcept,
        shortDescription: pfShort,
        clientRequirements: pfShort,
        designApproach: "Bespoke WORLD BUILDERS engineering and visual design.",
        techStack: pfTech.split(",").map((s) => s.trim()).filter(Boolean),
        servicesProvided: ["Website Development"],
        caseStudyBody: pfShort,
        liveWebsiteUrl: pfLiveUrl,
      }),
    });
    if (res.ok) {
      setPfTitle("");
      setPfShort("");
      setPfLiveUrl("");
      notify("Portfolio project created.");
      await loadOverview();
    } else {
      const err = await res.json();
      setError(err.error || "Could not create portfolio project.");
    }
  };

  const removePortfolio = async (id: string) => {
    const res = await fetch(`/api/admin/portfolio/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Portfolio item deleted.");
      await loadOverview();
    }
  };

  const savePackagePrice = async (pkg: ServicePackageRecord) => {
    const val = pkgPrices[pkg.id]?.trim() || null;
    const res = await fetch("/api/admin/packages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: pkg.id, configuredPrice: val }),
    });
    if (res.ok) {
      notify(`Updated pricing for ${pkg.name}.`);
      await loadOverview();
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settingsDraft),
    });
    if (res.ok) {
      notify("Website CMS settings saved.");
      await loadOverview();
    }
  };

  const uploadAdminAsset = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "showreel" | "poster" | "library"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (res.ok) {
      if (target === "showreel") setReelUrl(json.asset.publicUrl);
      if (target === "poster") setReelPoster(json.asset.publicUrl);
      notify(`Uploaded ${file.name}`);
      await loadOverview();
    } else {
      setError(json.error || "Upload failed");
    }
    e.target.value = "";
  };

  const activateShowreel = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/showreel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: reelTitle || "WORLD BUILDERS Studio Showreel",
        videoUrl: reelUrl,
        posterUrl: reelPoster,
        isWebglDemo: !reelUrl,
        isActive: true,
      }),
    });
    if (res.ok) {
      notify("Active showreel updated.");
      await loadOverview();
    }
  };

  const publishBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/blog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: blogTitle,
        category: blogCat,
        excerpt: blogExcerpt,
        content: blogContent,
      }),
    });
    if (res.ok) {
      setBlogTitle("");
      setBlogExcerpt("");
      setBlogContent("");
      notify("Blog article published.");
      await loadOverview();
    }
  };

  const publishTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientName: testClient,
        companyName: testCompany,
        quote: testQuote,
        verifiedOutcome: testOutcome,
        isApproved: true,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setTestClient("");
      setTestCompany("");
      setTestQuote("");
      setTestOutcome("");
      notify("Approved testimonial published.");
      await loadOverview();
    }
  };

  const runAdminProjectAction = async (action: string, payload: Record<string, unknown>, msg: string) => {
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, payload }),
    });
    if (res.ok) {
      notify(msg);
      await loadOverview();
    }
  };

  if (!data) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-sm text-[var(--wb-text-secondary)]">
        Loading WORLD BUILDERS Admin CRM...
      </div>
    );
  }

  const unreadCount = data.notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-7xl px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--wb-border)] pb-6">
        <div>
          <p className="wb-kicker">WORLD BUILDERS ADMIN CRM & CMS</p>
          <h1 className="font-heading mt-2 text-3xl font-bold text-[var(--wb-text-primary)]">
            Command Center
          </h1>
          <p className="text-xs text-[var(--wb-text-secondary)] mt-1">
            Signed in as {initialSession.email} ({initialSession.role})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/admin/overview", { method: "PATCH" });
              await loadOverview();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-3.5 py-2 text-xs"
          >
            <Bell className="h-3.5 w-3.5 text-[#00D9FF]" />
            Alerts ({unreadCount})
          </button>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-3.5 py-2 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-4 py-2 text-xs"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl border border-[#00D9FF]/40 bg-[#00D9FF]/10 px-4 py-3 text-xs text-[#00D9FF]">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["overview", "Overview & Analytics"],
            ["leads", `Leads Pipeline (${data.leads.length})`],
            ["portfolio", `Portfolio (${data.portfolioItems.length})`],
            ["pricing", "Pricing & Packages"],
            ["cms", "Website CMS & Settings"],
            ["showreel", "Showreel & Media"],
            ["blog", "Blog & Testimonials"],
            ["operations", "Projects, Invoices & Team"],
          ] as [TabKey, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-full px-4 py-2 text-xs font-medium transition ${
              tab === k
                ? "bg-[#2563FF] text-white"
                : "wb-card text-[var(--wb-text-secondary)] hover:text-[var(--wb-text-primary)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview */}
      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: "Total Leads", value: data.leads.length },
              { label: "Enquiries", value: data.enquiries.length },
              { label: "Portfolio Items", value: data.portfolioItems.length },
              { label: "Active Projects", value: data.projects.length },
              { label: "Open Tickets", value: data.supportTickets.filter((t) => t.status !== "Resolved").length },
            ].map((stat) => (
              <div key={stat.label} className="rounded-3xl wb-card p-5">
                <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--wb-text-secondary)]">
                  {stat.label}
                </p>
                <p className="font-heading mt-2 text-3xl font-bold text-[#00D9FF]">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl wb-card p-6 space-y-3">
              <h2 className="font-heading text-lg font-bold">Lead Pipeline Distribution</h2>
              <div className="space-y-2">
                {LEAD_STAGES.map((st) => {
                  const count = data.leads.filter((l) => l.stage === st).length;
                  return (
                    <div key={st} className="flex items-center justify-between text-xs border-b border-[var(--wb-border)] pb-2">
                      <span>{st}</span>
                      <span className="font-mono text-[#00D9FF]">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl wb-card p-6 space-y-3">
              <h2 className="font-heading text-lg font-bold">Recent Audit Activity</h2>
              {data.auditLogs.length === 0 ? (
                <p className="text-xs text-[var(--wb-text-secondary)]">No audit events recorded yet.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
                  {data.auditLogs.slice(0, 12).map((a) => (
                    <div key={a.id} className="border-b border-[var(--wb-border)] pb-2">
                      <p className="font-medium text-[var(--wb-text-primary)]">{a.summary}</p>
                      <p className="font-mono text-[10px] text-[var(--wb-text-secondary)]">
                        {a.actorEmail} • {new Date(a.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Leads CRM */}
      {tab === "leads" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-bold">Lead Management Pipeline</h2>
            <a
              href="/api/admin/leads?format=csv"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2563FF] px-4 py-2 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Export Leads CSV
            </a>
          </div>

          {data.leads.length === 0 ? (
            <div className="rounded-3xl wb-card p-8 text-sm text-[var(--wb-text-secondary)]">
              No leads yet. Enquiries submitted from Start Your Project or Contact Us appear here automatically.
            </div>
          ) : (
            <div className="space-y-4">
              {data.leads.map((lead) => (
                <div key={lead.id} className="rounded-3xl wb-card p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="font-heading text-lg font-bold text-[var(--wb-text-primary)]">
                        {lead.fullName} {lead.companyName ? `— ${lead.companyName}` : ""}
                      </h3>
                      <p className="text-xs text-[var(--wb-text-secondary)]">
                        {lead.email} • {lead.phone} • {lead.location || "Location N/A"}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[#00D9FF]">
                        {lead.businessCategory} • {lead.servicesRequested.join(", ")} • Budget: {lead.estimatedBudget}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={lead.stage}
                        onChange={(e) =>
                          updateLeadRow(lead.id, { stage: e.target.value as LeadStage })
                        }
                        className="rounded-full border border-[#00D9FF]/50 bg-[var(--wb-bg-primary)] px-3 py-1.5 text-xs"
                      >
                        {LEAD_STAGES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>

                      <input
                        type="text"
                        defaultValue={lead.assignedTo}
                        placeholder="Assign owner"
                        onBlur={(e) =>
                          updateLeadRow(lead.id, { assignedTo: e.target.value })
                        }
                        className="w-36 rounded-full border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-3 py-1.5 text-xs"
                      />

                      <input
                        type="date"
                        defaultValue={lead.followUpDate ? lead.followUpDate.slice(0, 10) : ""}
                        onChange={(e) =>
                          updateLeadRow(lead.id, {
                            followUpDate: e.target.value ? new Date(e.target.value).toISOString() : null,
                          })
                        }
                        className="rounded-full border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-[var(--wb-text-secondary)]">
                    {lead.notes.map((n) => (
                      <p key={n.id}>
                        <strong className="text-[var(--wb-text-primary)]">{n.author}:</strong> {n.text}
                      </p>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add CRM follow-up note..."
                      value={leadNotes[lead.id] || ""}
                      onChange={(e) =>
                        setLeadNotes((p) => ({ ...p, [lead.id]: e.target.value }))
                      }
                      className="flex-1 rounded-full border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => updateLeadRow(lead.id, { note: leadNotes[lead.id] })}
                      className="rounded-full bg-[#2563FF] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Add Note
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Portfolio Manager */}
      {tab === "portfolio" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form onSubmit={createPortfolio} className="lg:col-span-5 rounded-3xl wb-card p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold">Add Portfolio Project</h2>
            <input
              type="text"
              required
              placeholder="Project Title"
              value={pfTitle}
              onChange={(e) => setPfTitle(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
            />
            <select
              value={pfIndustry}
              onChange={(e) => setPfIndustry(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
            >
              {PORTFOLIO_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <textarea
              rows={3}
              required
              placeholder="Project description & case study summary"
              value={pfShort}
              onChange={(e) => setPfShort(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
            />
            <input
              type="text"
              placeholder="Tech stack (comma separated)"
              value={pfTech}
              onChange={(e) => setPfTech(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
            />
            <input
              type="url"
              placeholder="Live Website URL (optional)"
              value={pfLiveUrl}
              onChange={(e) => setPfLiveUrl(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
            />
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={pfConcept}
                onChange={(e) => setPfConcept(e.target.checked)}
              />
              Mark as Concept Demonstration
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Publish Project
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {data.portfolioItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl wb-card px-5 py-4 flex items-center justify-between gap-4"
              >
                <div>
                  <span className="font-mono text-[10px] text-[#00D9FF]">
                    {item.industry} • {item.isConceptDemo ? "Concept Demo" : "Client Project"}
                  </span>
                  <h3 className="font-heading text-sm font-bold">{item.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => removePortfolio(item.id)}
                  aria-label={`Delete ${item.title}`}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Pricing & Packages */}
      {tab === "pricing" && (
        <div className="grid gap-4 md:grid-cols-2">
          {data.servicePackages.map((pkg) => (
            <div key={pkg.id} className="rounded-3xl wb-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-[#00D9FF]">{pkg.category}</span>
                <span className="font-mono text-[11px] text-[var(--wb-text-secondary)]">
                  {pkg.billingCycle}
                </span>
              </div>
              <h3 className="font-heading text-lg font-bold">{pkg.name}</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter price (e.g. $4,500) or leave blank for Custom Quote"
                  value={pkgPrices[pkg.id] ?? ""}
                  onChange={(e) =>
                    setPkgPrices((p) => ({ ...p, [pkg.id]: e.target.value }))
                  }
                  className="flex-1 rounded-full border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => savePackagePrice(pkg)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#2563FF] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Save className="h-3.5 w-3.5" /> Save
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: Website CMS & Settings */}
      {tab === "cms" && settingsDraft && (
        <form onSubmit={saveSettings} className="rounded-3xl wb-card p-7 space-y-5">
          <h2 className="font-heading text-xl font-bold">Website Content, Contact & Analytics</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">Company Name</label>
              <input
                type="text"
                value={settingsDraft.companyName}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, companyName: e.target.value })}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">Primary Tagline</label>
              <input
                type="text"
                value={settingsDraft.primaryTagline}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, primaryTagline: e.target.value })}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">Hero Headline</label>
              <input
                type="text"
                value={settingsDraft.heroHeadline}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">Contact Email</label>
              <input
                type="email"
                value={settingsDraft.contactEmail}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">WhatsApp Number (digits w/ country code)</label>
              <input
                type="text"
                value={settingsDraft.whatsappNumber}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">Office Address</label>
              <input
                type="text"
                value={settingsDraft.officeAddress}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, officeAddress: e.target.value })}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">Google Analytics Measurement ID</label>
              <input
                type="text"
                value={settingsDraft.gaMeasurementId}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, gaMeasurementId: e.target.value })}
                placeholder="G-XXXXXXXXXX"
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">Meta Pixel ID (Consent Gated)</label>
              <input
                type="text"
                value={settingsDraft.metaPixelId}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, metaPixelId: e.target.value })}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[var(--wb-text-secondary)] mb-1">Hero Description</label>
            <textarea
              rows={3}
              value={settingsDraft.heroDescription}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, heroDescription: e.target.value })}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-6 py-2.5 text-xs font-semibold text-white"
          >
            <Save className="h-3.5 w-3.5" /> Save Website Settings
          </button>
        </form>
      )}

      {/* TAB 6: Showreel & Media Library */}
      {tab === "showreel" && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form onSubmit={activateShowreel} className="rounded-3xl wb-card p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold">Upload & Activate Studio Showreel</h2>
            <input
              type="text"
              placeholder="Showreel Title"
              value={reelTitle}
              onChange={(e) => setReelTitle(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
            />
            <div className="flex flex-wrap gap-3">
              <label className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-[var(--wb-border)] px-4 py-2 text-xs">
                <FileUp className="h-3.5 w-3.5 text-[#00D9FF]" />
                Upload MP4 / WebM Video
                <input type="file" accept=".mp4,.webm" className="hidden" onChange={(e) => uploadAdminAsset(e, "showreel")} />
              </label>
              <label className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-[var(--wb-border)] px-4 py-2 text-xs">
                <FileUp className="h-3.5 w-3.5 text-[#7C3AED]" />
                Upload Poster Image
                <input type="file" accept=".png,.jpg,.jpeg,.webp" className="hidden" onChange={(e) => uploadAdminAsset(e, "poster")} />
              </label>
            </div>
            {reelUrl && <p className="font-mono text-[11px] text-[#00D9FF]">Video Ready: {reelUrl}</p>}
            <button
              type="submit"
              className="rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Save Active Showreel
            </button>
          </form>

          <div className="rounded-3xl wb-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold">Media & 3D Asset Library</h2>
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#2563FF] px-4 py-2 text-xs font-semibold text-white">
                <FileUp className="h-3.5 w-3.5" /> Upload Asset
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,.svg,.glb,.gltf,.mp4,.webm,.pdf"
                  className="hidden"
                  onChange={(e) => uploadAdminAsset(e, "library")}
                />
              </label>
            </div>
            {data.projectMedia.length === 0 ? (
              <p className="text-xs text-[var(--wb-text-secondary)]">No uploaded assets yet.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {data.projectMedia.map((m) => (
                  <li key={m.id} className="flex items-center justify-between border-b border-[var(--wb-border)] pb-2">
                    <span>{m.fileName} ({m.kind})</span>
                    <span className="font-mono text-[10px] text-[#00D9FF]">{m.publicUrl}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: Blog & Testimonials */}
      {tab === "blog" && (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl wb-card p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold">Publish Blog Article</h2>
            <form onSubmit={publishBlog} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Article Title"
                value={blogTitle}
                onChange={(e) => setBlogTitle(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Category"
                value={blogCat}
                onChange={(e) => setBlogCat(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <input
                type="text"
                required
                placeholder="SEO Excerpt"
                value={blogExcerpt}
                onChange={(e) => setBlogExcerpt(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <textarea
                rows={4}
                required
                placeholder="Article Body..."
                value={blogContent}
                onChange={(e) => setBlogContent(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <button type="submit" className="rounded-full bg-[#2563FF] px-5 py-2 text-xs font-semibold text-white">
                Publish Article
              </button>
            </form>

            <div className="pt-4 border-t border-[var(--wb-border)] space-y-2">
              {data.blogPosts.map((b) => (
                <div key={b.id} className="flex items-center justify-between text-xs">
                  <span>{b.title}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/blog?id=${b.id}`, { method: "DELETE" });
                      await loadOverview();
                    }}
                    className="text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl wb-card p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold">Approved Client Testimonials</h2>
            <p className="text-xs text-[var(--wb-text-secondary)]">
              Only approved testimonials published here are shown on the public website.
            </p>
            <form onSubmit={publishTestimonial} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Client Name"
                value={testClient}
                onChange={(e) => setTestClient(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Company Name"
                value={testCompany}
                onChange={(e) => setTestCompany(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <textarea
                rows={3}
                required
                placeholder="Approved Quote"
                value={testQuote}
                onChange={(e) => setTestQuote(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <input
                type="text"
                placeholder="Verified Outcome (optional)"
                value={testOutcome}
                onChange={(e) => setTestOutcome(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <button type="submit" className="rounded-full bg-[#2563FF] px-5 py-2 text-xs font-semibold text-white">
                Publish Approved Testimonial
              </button>
            </form>

            <div className="pt-4 border-t border-[var(--wb-border)] space-y-2">
              {data.testimonials.map((t) => (
                <div key={t.id} className="flex items-center justify-between text-xs">
                  <span>{t.clientName} ({t.companyName})</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/testimonials?id=${t.id}`, { method: "DELETE" });
                      await loadOverview();
                    }}
                    className="text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: Operations (Projects, Invoices, Support Tickets, Employee Roles) */}
      {tab === "operations" && (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl wb-card p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold">Create Client Project</h2>
            <div className="grid gap-3">
              <input
                type="email"
                placeholder="Client Email"
                value={prjClientEmail}
                onChange={(e) => setPrjClientEmail(e.target.value)}
                className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <input
                type="text"
                placeholder="Client Name"
                value={prjClientName}
                onChange={(e) => setPrjClientName(e.target.value)}
                className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <input
                type="text"
                placeholder="Company Name"
                value={prjCompany}
                onChange={(e) => setPrjCompany(e.target.value)}
                className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <input
                type="text"
                placeholder="Project Title"
                value={prjTitle}
                onChange={(e) => setPrjTitle(e.target.value)}
                className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  runAdminProjectAction(
                    "create_project",
                    {
                      clientEmail: prjClientEmail,
                      clientName: prjClientName,
                      companyName: prjCompany,
                      title: prjTitle,
                    },
                    "Client project created."
                  )
                }
                className="rounded-full bg-[#2563FF] px-5 py-2 text-xs font-semibold text-white"
              >
                Create Project
              </button>
            </div>

            <h3 className="font-heading text-base font-bold pt-4 border-t border-[var(--wb-border)]">
              Issue Client Invoice
            </h3>
            <div className="grid gap-3">
              <input
                type="email"
                placeholder="Client Email"
                value={invClientEmail}
                onChange={(e) => setInvClientEmail(e.target.value)}
                className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <input
                type="text"
                placeholder="Invoice Title"
                value={invTitle}
                onChange={(e) => setInvTitle(e.target.value)}
                className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <input
                type="number"
                placeholder="Amount (USD)"
                value={invAmount}
                onChange={(e) => setInvAmount(e.target.value)}
                className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  runAdminProjectAction(
                    "create_invoice",
                    {
                      clientEmail: invClientEmail,
                      title: invTitle,
                      amount: Number(invAmount || 0),
                    },
                    "Invoice issued."
                  )
                }
                className="rounded-full bg-[#7C3AED] px-5 py-2 text-xs font-semibold text-white"
              >
                Issue Invoice
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl wb-card p-6 space-y-4">
              <h2 className="font-heading text-lg font-bold">Employee Role Management</h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="email"
                  placeholder="Staff Email"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2 text-xs"
                />
                <select
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value as UserRole)}
                  className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2 text-xs"
                >
                  <option value="admin">Agency Admin</option>
                  <option value="strategist">Growth Strategist</option>
                  <option value="developer">3D & Web Engineer</option>
                  <option value="client">Client User</option>
                </select>
                <input
                  type="password"
                  placeholder="Initial Password"
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2 text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  runAdminProjectAction(
                    "upsert_user",
                    {
                      email: staffEmail,
                      fullName: staffName,
                      role: staffRole,
                      password: staffPassword,
                    },
                    "Staff user saved."
                  )
                }
                className="rounded-full bg-[#2563FF] px-5 py-2 text-xs font-semibold text-white"
              >
                Save User Role
              </button>
            </div>

            <div className="rounded-3xl wb-card p-6 space-y-4">
              <h2 className="font-heading text-lg font-bold">Support Tickets</h2>
              {data.supportTickets.map((t) => (
                <div key={t.id} className="rounded-2xl border border-[var(--wb-border)] p-4 space-y-2 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span>{t.subject} ({t.clientEmail})</span>
                    <span className="text-[#00D9FF]">{t.status}</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Reply to client..."
                      value={ticketReply[t.id] || ""}
                      onChange={(e) =>
                        setTicketReply((p) => ({ ...p, [t.id]: e.target.value }))
                      }
                      className="flex-1 rounded-full border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-3 py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        runAdminProjectAction(
                          "reply_ticket",
                          {
                            ticketId: t.id,
                            message: ticketReply[t.id],
                            status: "In Progress",
                          },
                          "Ticket reply sent."
                        )
                      }
                      className="rounded-full bg-[#2563FF] px-4 py-1.5 text-white"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
