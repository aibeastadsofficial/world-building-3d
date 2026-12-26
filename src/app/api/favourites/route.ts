import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getFavourites, toggleFavourite } from "@/lib/db/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FAV_COOKIE = "ai_fav_session";

async function getOrCreateToken(): Promise<{ token: string; isNew: boolean }> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(FAV_COOKIE)?.value;
  if (existing && existing.length >= 12) {
    return { token: existing, isNew: false };
  }
  return { token: crypto.randomUUID(), isNew: true };
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(FAV_COOKIE)?.value;
  const ids = token ? await getFavourites(token) : [];
  return NextResponse.json({ ids });
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = z.object({ productId: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid productId" }, { status: 400 });
  }

  const { token, isNew } = await getOrCreateToken();
  const ids = await toggleFavourite(token, parsed.data.productId);
  const res = NextResponse.json({ ok: true, ids });
  if (isNew) {
    res.cookies.set(FAV_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 180,
    });
  }
  return res;
}
