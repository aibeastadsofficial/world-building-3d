import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { createProduct, readSnapshot } from "@/lib/db/store";
import { productCreateSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readSnapshot();
  return NextResponse.json({ products: db.products });
}

export async function POST(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = productCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const product = await createProduct(parsed.data);
  return NextResponse.json({ ok: true, product }, { status: 201 });
}
