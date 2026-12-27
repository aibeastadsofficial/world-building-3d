import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  getEnvAdminFallbackCredentials,
  getServerAdminSession,
  isStaffRole,
  safeEqual,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { findUserByEmail } from "@/lib/db/store";

export async function GET() {
  const session = await getServerAdminSession();
  return NextResponse.json({ authenticated: Boolean(session), session });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    const user = await findUserByEmail(email);
    let authenticatedSession: { userId: string; email: string; fullName: string; role: "super_admin" | "admin" | "strategist" | "developer" } | null = null;

    if (user && user.isActive && isStaffRole(user.role) && verifyPassword(password, user.passwordHash)) {
      authenticatedSession = {
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role as "super_admin" | "admin" | "strategist" | "developer",
      };
    } else {
      const envAdmin = getEnvAdminFallbackCredentials();
      if (safeEqual(email, envAdmin.email.toLowerCase()) && safeEqual(password, envAdmin.password)) {
        authenticatedSession = {
          userId: "env-admin",
          email: envAdmin.email,
          fullName: "WORLD BUILDERS Admin",
          role: "super_admin",
        };
      }
    }

    if (!authenticatedSession) {
      return NextResponse.json({ error: "Invalid administrator credentials." }, { status: 401 });
    }

    const token = signSessionToken(authenticatedSession);
    const res = NextResponse.json({ ok: true, session: authenticatedSession });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Authentication failed." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
