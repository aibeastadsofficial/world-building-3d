import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { createMaterial, readSnapshot } from "@/lib/db/store";
import { materialCreateSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readSnapshot();
  return NextResponse.json({ materials: db.materials });
}

export async function POST(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = materialCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }
  const material = await createMaterial(parsed.data);
  return NextResponse.json({ ok: true, material }, { status: 201 });
}
