import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerAdminSession } from "@/lib/auth";
import { readSnapshot, updateConsultationStatus } from "@/lib/db/store";

export const runtime = "nodejs";

function escapeCsv(val: unknown): string {
  const s = String(val ?? "");
  return `"${s.replaceAll('"', '""')}"`;
}

export async function GET(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readSnapshot();
  const { searchParams } = new URL(req.url);
  if (searchParams.get("format") === "csv") {
    const header = [
      "ID",
      "Created At",
      "Full Name",
      "Phone",
      "Email",
      "Location",
      "Property Type",
      "Budget",
      "Preferred Date",
      "Status",
      "Requirements",
    ].join(",");
    const rows = db.consultations.map((c) =>
      [
        c.id,
        c.createdAt,
        c.fullName,
        c.phone,
        c.email,
        c.projectLocation,
        c.propertyType,
        c.estimatedBudget,
        c.preferredDate,
        c.status,
        c.requirements,
      ]
        .map(escapeCsv)
        .join(",")
    );
    return new NextResponse([header, ...rows].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="absolute-interiors-consultations.csv"',
      },
    });
  }

  return NextResponse.json({ consultations: db.consultations });
}

export async function PATCH(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = z
    .object({
      id: z.string().min(1),
      status: z.enum(["requested", "confirmed", "completed", "cancelled"]),
    })
    .safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const updated = await updateConsultationStatus(parsed.data.id, parsed.data.status);
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, consultation: updated });
}
