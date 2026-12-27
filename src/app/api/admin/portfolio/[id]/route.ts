import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { deletePortfolioItem, updatePortfolioItem } from "@/lib/db/store";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await req.json();
  const updated = await updatePortfolioItem(id, body, session.email);
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, item: updated });
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const ok = await deletePortfolioItem(id, session.email);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
