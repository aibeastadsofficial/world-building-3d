import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_COOKIE_TTL,
  getServerAdminSession,
  signSessionToken,
  verifyAdminLogin,
} from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, user: session });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Valid email and password required" },
        { status: 400 }
      );
    }

    if (!verifyAdminLogin(parsed.data.email, parsed.data.password)) {
      return NextResponse.json(
        { ok: false, error: "Invalid administrator credentials" },
        { status: 401 }
      );
    }

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.url.startsWith("https://");
    const token = signSessionToken(parsed.data.email.trim().toLowerCase());
    const res = NextResponse.json({
      ok: true,
      user: { email: parsed.data.email.trim().toLowerCase(), role: "admin" },
    });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: ADMIN_COOKIE_TTL,
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: "Authentication error" }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
