"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, FileUp, Loader2, MessageSquare, Sparkles } from "lucide-react";
import { PORTFOLIO_CATEGORIES } from "@/types/domain";

const SERVICE_OPTIONS = [
  "Website Designing and Development",
  "E-commerce Website Development",
  "Digital Marketing",
  "Search Engine Optimization (SEO)",
  "Social Media Marketing",
  "Performance Marketing",
  "Business Branding",
  "Creative Advertising",
  "Digital Business Growth Solutions",
];

const WEBSITE_TYPES = [
  "Corporate / Business Flagship",
  "Interactive 3D Brand World",
  "E-commerce Online Store",
  "High-Converting Landing Page",
  "Custom Web Application / Portal",
  "Portfolio / Exhibition Site",
];

const BUDGET_OPTIONS = [
  "To Be Discussed",
  "Starter Scope ($1,500 – $4,000)",
  "Growth Scope ($4,000 – $10,000)",
  "Flagship 3D / Commerce ($10,000 – $25,000)",
  "Enterprise Custom ($25,000+)",
];

const TIMELINE_OPTIONS = [
  "Urgent (2 – 4 Weeks)",
  "Standard (4 – 8 Weeks)",
  "Comprehensive (8 – 14 Weeks)",
  "Ongoing Monthly Growth",
];

interface UploadedDocSummary {
  id: string;
  fileName: string;
  category: string;
  publicUrl: string;
}

export function ProjectRequirementBuilder({
  initialCategory = "",
  initialService = "",
  whatsappConfigured,
}: {
  initialCategory?: string;
  initialService?: string;
  whatsappConfigured: boolean;
}) {
  const [step, setStep] = useState(1);
  const [businessCategory, setBusinessCategory] = useState(
    initialCategory || PORTFOLIO_CATEGORIES[0]
  );
  const [requiredServices, setRequiredServices] = useState<string[]>(
    initialService ? [initialService] : ["Website Designing and Development"]
  );
  const [websiteType, setWebsiteType] = useState(WEBSITE_TYPES[1]);
  const [designPreference, setDesignPreference] = useState<"2D" | "3D" | "Hybrid 2D + 3D">(
    "Hybrid 2D + 3D"
  );
  const [pageCountRange, setPageCountRange] = useState("6 – 15 Pages");
  const [ecommerceRequirements, setEcommerceRequirements] = useState("");
  const [marketingRequirements, setMarketingRequirements] = useState("");
  const [seoRequirements, setSeoRequirements] = useState("");
  const [estimatedBudget, setEstimatedBudget] = useState(BUDGET_OPTIONS[0]);
  const [preferredTimeline, setPreferredTimeline] = useState(TIMELINE_OPTIONS[1]);
  const [referenceUrlsText, setReferenceUrlsText] = useState("");
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocSummary[]>([]);
  const [uploading, setUploading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessLocation, setBusinessLocation] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedResult, setSubmittedResult] = useState<{
    enquiryId: string;
    whatsappHref: string | null;
  } | null>(null);

  const toggleService = (srv: string) => {
    setRequiredServices((prev) =>
      prev.includes(srv) ? prev.filter((s) => s !== srv) : [...prev, srv]
    );
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    category: "brochure" | "logo" | "reference" | "project_doc"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", category);
      fd.append("ownerEmail", email || "prospect@worldbuilders.agency");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setUploadedDocs((prev) => [
        ...prev,
        {
          id: data.document.id,
          fileName: data.document.fileName,
          category: data.document.category,
          publicUrl: data.document.publicUrl,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const referenceUrls = referenceUrlsText
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "project_builder",
          fullName,
          companyName,
          email,
          phone,
          businessLocation,
          businessCategory,
          requiredServices,
          websiteType,
          designPreference,
          pageCountRange,
          ecommerceRequirements,
          marketingRequirements,
          seoRequirements,
          estimatedBudget,
          preferredTimeline,
          referenceUrls,
          uploadedDocumentIds: uploadedDocs.map((d) => d.id),
          projectDescription,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");
      setSubmittedResult({
        enquiryId: data.enquiry.id,
        whatsappHref: data.whatsappHref,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit requirement brief");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult) {
    return (
      <div className="rounded-3xl wb-card p-8 sm:p-12 text-center space-y-5">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#00D9FF]" />
        <h2 className="font-heading text-3xl font-bold text-[var(--wb-text-primary)]">
          Project Brief Received
        </h2>
        <p className="mx-auto max-w-xl text-sm text-[var(--wb-text-secondary)]">
          Your requirements have been recorded into the WORLD BUILDERS CRM pipeline (Reference{" "}
          <span className="font-mono text-[#00D9FF]">{submittedResult.enquiryId.slice(0, 8)}</span>). Our strategy team will review your brief and respond shortly.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {submittedResult.whatsappHref && (
            <a
              href={submittedResult.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-xs font-semibold text-black"
            >
              <MessageSquare className="h-4 w-4" />
              Continue on WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              setSubmittedResult(null);
              setStep(1);
            }}
            className="rounded-full border border-[var(--wb-border)] px-6 py-3 text-xs font-medium"
          >
            Submit Another Brief
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl wb-card p-6 sm:p-10 space-y-8">
      {/* Step Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--wb-border)] pb-5">
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setStep(n)}
              className={`h-8 rounded-full px-3.5 font-mono text-xs transition ${
                step === n
                  ? "bg-[#2563FF] text-white"
                  : step > n
                    ? "bg-[#00D9FF]/20 text-[#00D9FF]"
                    : "border border-[var(--wb-border)] text-[var(--wb-text-secondary)]"
              }`}
            >
              0{n}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-[var(--wb-text-secondary)]">
          STEP {step} OF 4
        </span>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Step 1: Category & Services */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-[#00D9FF] mb-2">
              Business Category / Industry
            </label>
            <select
              value={businessCategory}
              onChange={(e) => setBusinessCategory(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm text-[var(--wb-text-primary)]"
            >
              {[...PORTFOLIO_CATEGORIES, "Beauty and Wellness", "Construction", "Startups", "Other"].map(
                (c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-[#00D9FF] mb-3">
              Select Required Services
            </label>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICE_OPTIONS.map((srv) => {
                const selected = requiredServices.includes(srv);
                return (
                  <button
                    key={srv}
                    type="button"
                    onClick={() => toggleService(srv)}
                    className={`text-left rounded-2xl border px-4 py-3 text-xs font-medium transition ${
                      selected
                        ? "border-[#00D9FF] bg-[#2563FF]/20 text-[var(--wb-text-primary)]"
                        : "border-[var(--wb-border)] text-[var(--wb-text-secondary)] hover:border-[#2563FF]/40"
                    }`}
                  >
                    {srv}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Architecture, 2D/3D, Commerce, Marketing, SEO */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-[#00D9FF] mb-2">
                Website Type
              </label>
              <select
                value={websiteType}
                onChange={(e) => setWebsiteType(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
              >
                {WEBSITE_TYPES.map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-[#00D9FF] mb-2">
                2D / 3D Preference
              </label>
              <select
                value={designPreference}
                onChange={(e) =>
                  setDesignPreference(e.target.value as "2D" | "3D" | "Hybrid 2D + 3D")
                }
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
              >
                <option value="Hybrid 2D + 3D">Hybrid 2D + 3D</option>
                <option value="3D">Full Interactive 3D</option>
                <option value="2D">Clean 2D Editorial</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-[#00D9FF] mb-2">
                Estimated Page Count
              </label>
              <input
                type="text"
                value={pageCountRange}
                onChange={(e) => setPageCountRange(e.target.value)}
                placeholder="e.g. 6 – 15 pages"
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1.5">
                E-commerce Requirements (Optional)
              </label>
              <textarea
                rows={3}
                value={ecommerceRequirements}
                onChange={(e) => setEcommerceRequirements(e.target.value)}
                placeholder="SKU count, Shopify/WooCommerce, payment gateways..."
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-3.5 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1.5">
                Digital Marketing Goals (Optional)
              </label>
              <textarea
                rows={3}
                value={marketingRequirements}
                onChange={(e) => setMarketingRequirements(e.target.value)}
                placeholder="Google Ads, Meta reels, target regions..."
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-3.5 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1.5">
                SEO Requirements (Optional)
              </label>
              <textarea
                rows={3}
                value={seoRequirements}
                onChange={(e) => setSeoRequirements(e.target.value)}
                placeholder="Target cities, audit needs, technical migration..."
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-3.5 py-2.5 text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Budget, Timeline, References & File Uploads */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-[#00D9FF] mb-2">
                Estimated Budget Range
              </label>
              <select
                value={estimatedBudget}
                onChange={(e) => setEstimatedBudget(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
              >
                {BUDGET_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-[#00D9FF] mb-2">
                Preferred Delivery Timeline
              </label>
              <select
                value={preferredTimeline}
                onChange={(e) => setPreferredTimeline(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
              >
                {TIMELINE_OPTIONS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-[#00D9FF] mb-2">
              Reference Website URLs (Optional, comma or line separated)
            </label>
            <textarea
              rows={2}
              value={referenceUrlsText}
              onChange={(e) => setReferenceUrlsText(e.target.value)}
              placeholder="https://example.com, https://inspiration.example"
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
            />
          </div>

          <div className="rounded-2xl border border-dashed border-[var(--wb-border)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[var(--wb-text-primary)]">
                  Upload Brochures, Logos, Reference Images or Project Docs
                </p>
                <p className="text-xs text-[var(--wb-text-secondary)]">
                  PDF, PNG, JPG, WEBP, SVG, DOC, DOCX (max 15 MB per file)
                </p>
              </div>
              {uploading && <Loader2 className="h-5 w-5 animate-spin text-[#00D9FF]" />}
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              {(
                [
                  { cat: "brochure", label: "Upload Brochure" },
                  { cat: "logo", label: "Upload Logo" },
                  { cat: "reference", label: "Reference Image" },
                  { cat: "project_doc", label: "Project Brief PDF" },
                ] as const
              ).map((btn) => (
                <label
                  key={btn.cat}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-4 py-2 text-xs font-medium hover:border-[#00D9FF] transition"
                >
                  <FileUp className="h-3.5 w-3.5 text-[#00D9FF]" />
                  {btn.label}
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, btn.cat)}
                  />
                </label>
              ))}
            </div>

            {uploadedDocs.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-xs text-[#00D9FF]">
                {uploadedDocs.map((d) => (
                  <li key={d.id}>✓ {d.fileName} ({d.category})</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Step 4: Contact Details & Description */}
      {step === 4 && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1.5">
                Company / Brand Name
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--wb-text-secondary)] mb-1.5">
                Phone / WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[var(--wb-text-secondary)] mb-1.5">
              Business Location (City / Country)
            </label>
            <input
              type="text"
              value={businessLocation}
              onChange={(e) => setBusinessLocation(e.target.value)}
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-[var(--wb-text-secondary)] mb-1.5">
              Project Description & Goals *
            </label>
            <textarea
              rows={4}
              required
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              placeholder="Tell us about your business goals, target audience, and what success looks like..."
              className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
            />
          </div>

          {whatsappConfigured && (
            <p className="text-xs text-[#00D9FF]">
              After submitting, you will also get a direct WhatsApp handoff link pre-filled with your brief reference.
            </p>
          )}
        </div>
      )}

      {/* Navigation Footer */}
      <div className="flex items-center justify-between border-t border-[var(--wb-border)] pt-6">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--wb-border)] px-5 py-2.5 text-xs font-medium disabled:opacity-40"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            className="inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-6 py-2.5 text-xs font-semibold text-white"
          >
            Continue
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563FF] to-[#7C3AED] px-7 py-3 text-xs font-semibold text-white shadow-[0_0_25px_rgba(37,99,255,0.45)] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Submit Project Requirements
          </button>
        )}
      </div>
    </form>
  );
}
