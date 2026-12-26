import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerAdminSession } from "@/lib/auth";
import { readSnapshot, updateEnquiryStatus } from "@/lib/db/store";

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
      "Email",
      "Phone",
      "Product",
      "Material",
      "Color",
      "Status",
      "Message",
    ].join(",");
    const rows = db.enquiries.map((e) =>
      [
        e.id,
        e.createdAt,
        e.fullName,
        e.email,
        e.phone,
        e.productName || "",
        e.selectedMaterial || "",
        e.selectedColor || "",
        e.status,
        e.message,
      ]
        .map(escapeCsv)
        .join(",")
    );
    return new NextResponse([header, ...rows].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="absolute-interiors-enquiries.csv"',
      },
    });
  }

  return NextResponse.json({ enquiries: db.enquiries });
}

export async function PATCH(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = z
    .object({
      id: z.string().min(1),
      status: z.enum(["new", "in_review", "quoted", "archived"]),
    })
    .safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const updated = await updateEnquiryStatus(parsed.data.id, parsed.data.status);
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, enquiry: updated });
}
