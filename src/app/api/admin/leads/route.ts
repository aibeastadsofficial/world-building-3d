import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { readSnapshot, updateLead } from "@/lib/db/store";
import { leadUpdateSchema } from "@/lib/validation";
import type { LeadStage } from "@/types/domain";

export async function GET(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format");
  const db = await readSnapshot();

  if (format === "csv") {
    const header = [
      "ID",
      "Full Name",
      "Company",
      "Email",
      "Phone",
      "Location",
      "Category",
      "Services",
      "Budget",
      "Timeline",
      "Stage",
      "Assigned To",
      "Follow Up Date",
      "Created At",
    ].join(",");
    const escape = (val: string) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = db.leads.map((l) =>
      [
        l.id,
        l.fullName,
        l.companyName,
        l.email,
        l.phone,
        l.location,
        l.businessCategory,
        l.servicesRequested.join(" | "),
        l.estimatedBudget,
        l.preferredTimeline,
        l.stage,
        l.assignedTo,
        l.followUpDate ?? "",
        l.createdAt,
      ]
        .map(escape)
        .join(",")
    );
    const csv = [header, ...rows].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="world-builders-leads.csv"',
      },
    });
  }

  return NextResponse.json({ leads: db.leads });
}

export async function PATCH(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as { id?: string } & Record<string, unknown>;
    if (!body.id) return NextResponse.json({ error: "Lead id required" }, { status: 400 });
    const parsed = leadUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
    }
    const updated = await updateLead(
      body.id,
      {
        stage: parsed.data.stage as LeadStage | undefined,
        assignedTo: parsed.data.assignedTo,
        followUpDate: parsed.data.followUpDate,
        note: parsed.data.note,
      },
      session.email
    );
    if (!updated) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    return NextResponse.json({ ok: true, lead: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update lead" }, { status: 400 });
  }
}
