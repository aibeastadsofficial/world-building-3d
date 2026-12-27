import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { createTestimonial, deleteTestimonial } from "@/lib/db/store";
import { testimonialCreateSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const json = await req.json();
    const parsed = testimonialCreateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid testimonial" }, { status: 400 });
    }
    const testimonial = await createTestimonial(parsed.data, session.email);
    return NextResponse.json({ ok: true, testimonial }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save testimonial" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Testimonial id required" }, { status: 400 });
  const ok = await deleteTestimonial(id, session.email);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
