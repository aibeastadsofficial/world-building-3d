import { NextResponse } from "next/server";
import {
  CLIENT_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  getEnvClientDemoCredentials,
  getServerClientSession,
  safeEqual,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { createOrUpdateUser, findUserByEmail } from "@/lib/db/store";

export async function GET() {
  const session = await getServerClientSession();
  return NextResponse.json({ authenticated: Boolean(session), session });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      mode?: "login" | "register";
      email?: string;
      password?: string;
      fullName?: string;
    };
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!email || password.length < 6) {
      return NextResponse.json(
        { error: "Valid email and password (6+ characters) are required." },
        { status: 400 }
      );
    }

    if (body.mode === "register") {
      const existing = await findUserByEmail(email);
      if (existing) {
        return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
      }
      const user = await createOrUpdateUser(
        {
          email,
          fullName: (body.fullName || email.split("@")[0]).trim(),
          role: "client",
          password,
        },
        email
      );
      const sessionPayload = {
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      };
      const token = signSessionToken(sessionPayload);
      const res = NextResponse.json({ ok: true, session: sessionPayload }, { status: 201 });
      res.cookies.set(CLIENT_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: SESSION_TTL_SECONDS,
      });
      return res;
    }

    const user = await findUserByEmail(email);
    let sessionPayload: {
      userId: string;
      email: string;
      fullName: string;
      role: "client" | "super_admin" | "admin" | "strategist" | "developer";
    } | null = null;

    if (user && user.isActive && verifyPassword(password, user.passwordHash)) {
      sessionPayload = {
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      };
    } else {
      const demo = getEnvClientDemoCredentials();
      if (safeEqual(email, demo.email.toLowerCase()) && safeEqual(password, demo.password)) {
        sessionPayload = {
          userId: "usr-client-demo",
          email: demo.email,
          fullName: "Concept Portal Member",
          role: "client",
        };
      }
    }

    if (!sessionPayload) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = signSessionToken(sessionPayload);
    const res = NextResponse.json({ ok: true, session: sessionPayload });
    res.cookies.set(CLIENT_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Client authentication failed." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(CLIENT_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
