import { NextResponse } from "next/server";
import { getServerClientSession } from "@/lib/auth";
import {
  createSupportTicket,
  readSnapshot,
  replySupportTicket,
  updateProjectMilestoneOrFeedback,
} from "@/lib/db/store";
import { supportTicketCreateSchema } from "@/lib/validation";

export async function GET() {
  const session = await getServerClientSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readSnapshot();
  const email = session.email.toLowerCase();

  const projects = db.projects.filter((p) => p.clientEmail.toLowerCase() === email);
  const projectIds = new Set(projects.map((p) => p.id));
  const documents = db.uploadedDocuments.filter(
    (d) => d.ownerEmail.toLowerCase() === email || (d.projectId && projectIds.has(d.projectId))
  );
  const invoices = db.invoices.filter((i) => i.clientEmail.toLowerCase() === email);
  const payments = db.payments.filter((p) => p.clientEmail.toLowerCase() === email);
  const tickets = db.supportTickets.filter((t) => t.clientEmail.toLowerCase() === email);

  return NextResponse.json({
    session,
    projects,
    documents,
    invoices,
    payments,
    tickets,
  });
}

export async function POST(req: Request) {
  const session = await getServerClientSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as {
      action?: "feedback" | "create_ticket" | "reply_ticket";
      projectId?: string;
      message?: string;
      subject?: string;
      priority?: "Normal" | "High" | "Urgent";
      ticketId?: string;
    };

    if (body.action === "feedback" && body.projectId && body.message) {
      const db = await readSnapshot();
      const owns = db.projects.some(
        (p) => p.id === body.projectId && p.clientEmail.toLowerCase() === session.email.toLowerCase()
      );
      if (!owns) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

      const updated = await updateProjectMilestoneOrFeedback(body.projectId, {
        feedbackAuthor: session.fullName,
        feedbackRole: "client",
        feedbackMessage: body.message.trim(),
      });
      return NextResponse.json({ ok: true, project: updated });
    }

    if (body.action === "create_ticket") {
      const parsed = supportTicketCreateSchema.safeParse({
        projectId: body.projectId ?? null,
        subject: body.subject,
        priority: body.priority ?? "Normal",
        message: body.message,
      });
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid ticket" }, { status: 400 });
      }
      const db = await readSnapshot();
      const client = db.clients.find((c) => c.email.toLowerCase() === session.email.toLowerCase());
      const ticket = await createSupportTicket({
        clientId: client?.id ?? session.userId,
        clientEmail: session.email,
        projectId: parsed.data.projectId,
        subject: parsed.data.subject,
        priority: parsed.data.priority,
        senderName: session.fullName,
        body: parsed.data.message,
      });
      return NextResponse.json({ ok: true, ticket }, { status: 201 });
    }

    if (body.action === "reply_ticket" && body.ticketId && body.message) {
      const ticket = await replySupportTicket(
        body.ticketId,
        session.fullName,
        "client",
        body.message.trim()
      );
      if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
      return NextResponse.json({ ok: true, ticket });
    }

    return NextResponse.json({ error: "Unsupported portal action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Failed to process client action" }, { status: 400 });
  }
}
