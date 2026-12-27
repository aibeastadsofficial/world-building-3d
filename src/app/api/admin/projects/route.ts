import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import {
  createClientProject,
  createInvoice,
  createOrUpdateUser,
  recordPayment,
  replySupportTicket,
  updateProjectMilestoneOrFeedback,
} from "@/lib/db/store";
import type { ProjectRecord, UserRole } from "@/types/domain";

export async function POST(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as {
      action?:
        | "create_project"
        | "update_project"
        | "create_invoice"
        | "record_payment"
        | "reply_ticket"
        | "upsert_user";
      payload?: Record<string, unknown>;
    };
    const p = body.payload || {};

    switch (body.action) {
      case "create_project": {
        const project = await createClientProject(
          {
            clientEmail: String(p.clientEmail || ""),
            clientName: String(p.clientName || ""),
            companyName: String(p.companyName || ""),
            title: String(p.title || ""),
            serviceTrack: String(p.serviceTrack || "Full-Stack Digital World"),
            previewUrl: String(p.previewUrl || ""),
            summary: String(p.summary || ""),
          },
          session.email
        );
        return NextResponse.json({ ok: true, project }, { status: 201 });
      }
      case "update_project": {
        const updated = await updateProjectMilestoneOrFeedback(String(p.projectId || ""), {
          status: p.status as ProjectRecord["status"] | undefined,
          progressPercent: p.progressPercent !== undefined ? Number(p.progressPercent) : undefined,
          previewUrl: p.previewUrl !== undefined ? String(p.previewUrl) : undefined,
          milestoneId: p.milestoneId ? String(p.milestoneId) : undefined,
          milestoneStatus: p.milestoneStatus as "Pending" | "In Progress" | "Review Ready" | "Approved" | undefined,
          feedbackAuthor: p.feedbackMessage ? session.fullName : undefined,
          feedbackRole: "team",
          feedbackMessage: p.feedbackMessage ? String(p.feedbackMessage) : undefined,
        });
        if (!updated) return NextResponse.json({ error: "Project not found" }, { status: 404 });
        return NextResponse.json({ ok: true, project: updated });
      }
      case "create_invoice": {
        const inv = await createInvoice(
          {
            clientId: String(p.clientId || ""),
            clientEmail: String(p.clientEmail || ""),
            projectId: p.projectId ? String(p.projectId) : null,
            title: String(p.title || "Project Milestone Invoice"),
            currency: String(p.currency || "USD"),
            amount: Number(p.amount || 0),
            status: (p.status as "Draft" | "Issued" | "Paid" | "Overdue") || "Issued",
            dueDate: String(p.dueDate || new Date(Date.now() + 14 * 86400000).toISOString()),
            notes: String(p.notes || ""),
          },
          session.email
        );
        return NextResponse.json({ ok: true, invoice: inv }, { status: 201 });
      }
      case "record_payment": {
        const payment = await recordPayment(
          {
            invoiceId: String(p.invoiceId || ""),
            clientEmail: String(p.clientEmail || ""),
            amount: Number(p.amount || 0),
            currency: String(p.currency || "USD"),
            provider: (p.provider as "Razorpay" | "Stripe" | "Bank Transfer" | "Manual") || "Manual",
            transactionRef: String(p.transactionRef || `TXN-${Date.now()}`),
            status: "Captured",
          },
          session.email
        );
        return NextResponse.json({ ok: true, payment }, { status: 201 });
      }
      case "reply_ticket": {
        const ticket = await replySupportTicket(
          String(p.ticketId || ""),
          session.fullName,
          "team",
          String(p.message || ""),
          p.status as "Open" | "In Progress" | "Resolved" | undefined
        );
        if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
        return NextResponse.json({ ok: true, ticket });
      }
      case "upsert_user": {
        const user = await createOrUpdateUser(
          {
            email: String(p.email || ""),
            fullName: String(p.fullName || ""),
            role: (p.role as UserRole) || "strategist",
            password: p.password ? String(p.password) : undefined,
            title: p.title ? String(p.title) : undefined,
            isActive: p.isActive !== undefined ? Boolean(p.isActive) : true,
          },
          session.email
        );
        return NextResponse.json({ ok: true, user });
      }
      default:
        return NextResponse.json({ error: "Unknown admin action" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Admin project action failed" }, { status: 400 });
  }
}
