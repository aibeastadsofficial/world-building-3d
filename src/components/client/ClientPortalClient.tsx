"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileUp,
  LogOut,
  MessageSquare,
  Receipt,
  Send,
} from "lucide-react";
import type {
  InvoiceRecord,
  PaymentRecord,
  ProjectRecord,
  SupportTicketRecord,
  UploadedDocumentRecord,
} from "@/types/domain";
import type { SessionPayload } from "@/lib/auth";

export function ClientPortalClient({ initialSession }: { initialSession: SessionPayload }) {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [documents, setDocuments] = useState<UploadedDocumentRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [feedbackText, setFeedbackText] = useState<Record<string, string>>({});
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketBody, setTicketBody] = useState("");
  const [ticketPriority, setTicketPriority] = useState<"Normal" | "High" | "Urgent">("Normal");
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [statusMsg, setStatusMsg] = useState("");

  const loadData = useCallback(async () => {
    const res = await fetch("/api/client/portal");
    if (res.status === 401) {
      router.push("/client/login");
      return;
    }
    const data = await res.json();
    setProjects(data.projects || []);
    setDocuments(data.documents || []);
    setInvoices(data.invoices || []);
    setPayments(data.payments || []);
    setTickets(data.tickets || []);
  }, [router]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const logout = async () => {
    await fetch("/api/client/auth", { method: "DELETE" });
    router.push("/client/login");
    router.refresh();
  };

  const sendFeedback = async (projectId: string) => {
    const msg = feedbackText[projectId]?.trim();
    if (!msg) return;
    await fetch("/api/client/portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "feedback", projectId, message: msg }),
    });
    setFeedbackText((prev) => ({ ...prev, [projectId]: "" }));
    setStatusMsg("Feedback sent to project team.");
    await loadData();
  };

  const uploadRequirementDoc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", "project_doc");
    fd.append("ownerEmail", initialSession.email);
    if (projects[0]?.id) fd.append("projectId", projects[0].id);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      setStatusMsg("Document uploaded to workspace.");
      await loadData();
    }
    e.target.value = "";
  };

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/client/portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_ticket",
        projectId: projects[0]?.id ?? null,
        subject: ticketSubject,
        priority: ticketPriority,
        message: ticketBody,
      }),
    });
    if (res.ok) {
      setTicketSubject("");
      setTicketBody("");
      setStatusMsg("Support ticket opened.");
      await loadData();
    }
  };

  const replyTicket = async (ticketId: string) => {
    const message = replyText[ticketId]?.trim();
    if (!message) return;
    await fetch("/api/client/portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reply_ticket", ticketId, message }),
    });
    setReplyText((prev) => ({ ...prev, [ticketId]: "" }));
    await loadData();
  };

  return (
    <div className="mx-auto max-w-7xl px-6 space-y-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--wb-border)] pb-6">
        <div>
          <p className="wb-kicker">CLIENT WORKSPACE</p>
          <h1 className="font-heading mt-2 text-3xl sm:text-4xl font-bold text-[var(--wb-text-primary)]">
            Welcome, {initialSession.fullName}
          </h1>
          <p className="text-xs text-[var(--wb-text-secondary)] mt-1">{initialSession.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold text-white">
            <FileUp className="h-3.5 w-3.5" />
            Upload Requirements
            <input type="file" className="hidden" onChange={uploadRequirementDoc} />
          </label>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--wb-border)] px-4 py-2.5 text-xs font-medium"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-2xl border border-[#00D9FF]/40 bg-[#00D9FF]/10 px-4 py-3 text-xs text-[#00D9FF]">
          {statusMsg}
        </div>
      )}

      {/* Projects & Milestones */}
      <section className="space-y-6">
        <h2 className="font-heading text-2xl font-bold text-[var(--wb-text-primary)]">
          Active Projects & Milestones
        </h2>
        {projects.length === 0 ? (
          <div className="rounded-3xl wb-card p-8 text-sm text-[var(--wb-text-secondary)]">
            No active projects assigned to {initialSession.email} yet. Submit a brief via{" "}
            <Link href="/start-project" className="text-[#00D9FF] underline">
              Start Your Project
            </Link>
            .
          </div>
        ) : (
          projects.map((prj) => (
            <div key={prj.id} className="rounded-3xl wb-card p-7 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#00D9FF]">{prj.status}</span>
                    {prj.isConceptSample && (
                      <span className="rounded-full border border-[var(--wb-border)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--wb-text-secondary)]">
                        Sample Workspace
                      </span>
                    )}
                  </div>
                  <h3 className="font-heading mt-1 text-2xl font-bold text-[var(--wb-text-primary)]">
                    {prj.title}
                  </h3>
                  <p className="text-xs text-[var(--wb-text-secondary)] mt-1">
                    {prj.companyName} • {prj.serviceTrack}
                  </p>
                </div>

                {prj.previewUrl && (
                  <Link
                    href={prj.previewUrl}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#00D9FF]/50 bg-[#00D9FF]/10 px-4 py-2 text-xs font-semibold text-[#00D9FF]"
                  >
                    Inspect Preview
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[var(--wb-text-secondary)]">Overall Delivery Progress</span>
                  <span className="font-mono text-[#00D9FF]">{prj.progressPercent}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#2563FF] to-[#00D9FF]"
                    style={{ width: `${prj.progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Milestones */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {prj.milestones.map((m) => (
                  <div key={m.id} className="rounded-2xl border border-[var(--wb-border)] p-4">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#00D9FF]">{m.status}</span>
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${
                          m.status === "Approved" ? "text-[#00D9FF]" : "text-[var(--wb-text-secondary)]"
                        }`}
                      />
                    </div>
                    <h4 className="font-heading mt-2 text-sm font-semibold text-[var(--wb-text-primary)]">
                      {m.title}
                    </h4>
                    <p className="mt-1 text-xs text-[var(--wb-text-secondary)]">{m.description}</p>
                  </div>
                ))}
              </div>

              {/* Preview Feedback Stream */}
              <div className="border-t border-[var(--wb-border)] pt-5 space-y-3">
                <p className="font-mono text-xs uppercase tracking-widest text-[var(--wb-text-secondary)]">
                  Team Updates & Client Feedback
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {prj.feedback.map((fb) => (
                    <div key={fb.id} className="rounded-xl border border-[var(--wb-border)] px-4 py-2.5 text-xs">
                      <span className="font-semibold text-[#00D9FF]">{fb.authorName}: </span>
                      <span className="text-[var(--wb-text-primary)]">{fb.message}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Submit preview feedback or approval notes..."
                    value={feedbackText[prj.id] || ""}
                    onChange={(e) =>
                      setFeedbackText((prev) => ({ ...prev, [prj.id]: e.target.value }))
                    }
                    className="flex-1 rounded-full border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => sendFeedback(prj.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2563FF] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Send className="h-3.5 w-3.5" /> Send
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Documents, Invoices & Payments */}
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl wb-card p-6 space-y-4">
          <h2 className="font-heading text-xl font-bold text-[var(--wb-text-primary)]">
            Project Documents & Deliverables
          </h2>
          {documents.length === 0 ? (
            <p className="text-xs text-[var(--wb-text-secondary)]">
              No uploaded files yet. Use &ldquo;Upload Requirements&rdquo; above to share brand files.
            </p>
          ) : (
            <ul className="space-y-2">
              {documents.map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between rounded-2xl border border-[var(--wb-border)] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-medium text-[var(--wb-text-primary)]">{d.fileName}</p>
                    <p className="text-[11px] text-[var(--wb-text-secondary)]">{d.category}</p>
                  </div>
                  <a
                    href={d.publicUrl}
                    download
                    className="inline-flex items-center gap-1 text-[#00D9FF] hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl wb-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-[#00D9FF]" />
            <h2 className="font-heading text-xl font-bold text-[var(--wb-text-primary)]">
              Invoices & Payments
            </h2>
          </div>
          {invoices.length === 0 ? (
            <p className="text-xs text-[var(--wb-text-secondary)]">No invoices issued yet.</p>
          ) : (
            <div className="space-y-2">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="rounded-2xl border border-[var(--wb-border)] px-4 py-3 text-xs flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold text-[var(--wb-text-primary)]">
                      {inv.invoiceNumber} — {inv.title}
                    </p>
                    <p className="text-[11px] text-[var(--wb-text-secondary)]">{inv.notes}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-semibold text-[var(--wb-text-primary)]">
                      {inv.currency} {inv.amount}
                    </p>
                    <span className="font-mono text-[10px] text-[#00D9FF]">{inv.status}</span>
                  </div>
                </div>
              ))}
              {payments.length > 0 && (
                <p className="pt-2 font-mono text-[11px] text-[var(--wb-text-secondary)]">
                  Recorded Payments: {payments.length}
                </p>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Support Tickets */}
      <section className="rounded-3xl wb-card p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-[#00D9FF]" />
          <h2 className="font-heading text-xl font-bold text-[var(--wb-text-primary)]">
            Support Tickets & Team Communication
          </h2>
        </div>

        <form onSubmit={createTicket} className="grid gap-3 sm:grid-cols-12">
          <input
            type="text"
            required
            placeholder="Ticket Subject"
            value={ticketSubject}
            onChange={(e) => setTicketSubject(e.target.value)}
            className="sm:col-span-5 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
          />
          <select
            value={ticketPriority}
            onChange={(e) => setTicketPriority(e.target.value as "Normal" | "High" | "Urgent")}
            className="sm:col-span-2 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-3 py-2.5 text-xs"
          >
            <option value="Normal">Normal</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </select>
          <input
            type="text"
            required
            placeholder="Message to your project team..."
            value={ticketBody}
            onChange={(e) => setTicketBody(e.target.value)}
            className="sm:col-span-3 rounded-2xl border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-2.5 text-xs"
          />
          <button
            type="submit"
            className="sm:col-span-2 rounded-full bg-[#2563FF] px-4 py-2.5 text-xs font-semibold text-white"
          >
            Open Ticket
          </button>
        </form>

        <div className="space-y-4">
          {tickets.map((t) => (
            <div key={t.id} className="rounded-2xl border border-[var(--wb-border)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-sm font-bold text-[var(--wb-text-primary)]">
                  {t.subject}
                </h3>
                <span className="font-mono text-[11px] text-[#00D9FF]">
                  {t.priority} • {t.status}
                </span>
              </div>
              <div className="space-y-1.5">
                {t.messages.map((m) => (
                  <p key={m.id} className="text-xs text-[var(--wb-text-secondary)]">
                    <strong className="text-[var(--wb-text-primary)]">{m.sender}:</strong> {m.body}
                  </p>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Reply to thread..."
                  value={replyText[t.id] || ""}
                  onChange={(e) => setReplyText((p) => ({ ...p, [t.id]: e.target.value }))}
                  className="flex-1 rounded-full border border-[var(--wb-border)] bg-[var(--wb-bg-primary)] px-4 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => replyTicket(t.id)}
                  className="rounded-full border border-[var(--wb-border)] px-4 py-1.5 text-xs font-medium hover:border-[#00D9FF]"
                >
                  Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
