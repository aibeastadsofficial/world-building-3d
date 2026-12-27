"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function ContactFormClient() {
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [kind, setKind] = useState<"contact" | "seo_audit">("contact");
  const [projectDescription, setProjectDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ id: string; whatsappHref: string | null } | null>(null);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          fullName,
          companyName,
          email,
          phone,
          requiredServices: [kind === "seo_audit" ? "SEO Audit" : "General Enquiry"],
          projectDescription,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send message");
      setDone({ id: data.enquiry.id, whatsappHref: data.whatsappHref });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-3xl wb-card p-8 text-center space-y-4">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#00D9FF]" />
        <h3 className="font-heading text-2xl font-bold text-[var(--wb-text-primary)]">
          Message Received
        </h3>
        <p className="text-sm text-[var(--wb-text-secondary)]">
          Reference <span className="font-mono text-[#00D9FF]">{done.id.slice(0, 8)}</span> has been logged in our CRM.
        </p>
        {done.whatsappHref && (
          <a
            href={done.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-black"
          >
            Open WhatsApp Chat
          </a>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-3xl wb-card p-7 sm:p-8 space-y-4">
      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
          {error}
        </div>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setKind("contact")}
          className={`rounded-full px-4 py-1.5 text-xs font-medium ${
            kind === "contact" ? "bg-[#2563FF] text-white" : "border border-[var(--wb-border)]"
          }`}
        >
          General Enquiry
        </button>
        <button
          type="button"
          onClick={() => setKind("seo_audit")}
          className={`rounded-full px-4 py-1.5 text-xs font-medium ${
            kind === "seo_audit" ? "bg-[#2563FF] text-white" : "border border-[var(--wb-border)]"
          }`}
        >
          Request SEO Audit
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="text"
          required
          placeholder="Full Name *"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
        />
        <input
          type="text"
          placeholder="Company Name"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
        />
        <input
          type="email"
          required
          placeholder="Email Address *"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
        />
        <input
          type="tel"
          required
          placeholder="Phone / WhatsApp *"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
        />
      </div>

      <textarea
        rows={4}
        required
        placeholder={
          kind === "seo_audit"
            ? "Share your website URL and target markets for a technical SEO review..."
            : "Tell us about your project, goals, or questions..."
        }
        value={projectDescription}
        onChange={(e) => setProjectDescription(e.target.value)}
        className="w-full rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-3 text-sm"
      />

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563FF] to-[#7C3AED] px-6 py-3 text-xs font-semibold text-white"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Send Message
      </button>
    </form>
  );
}
