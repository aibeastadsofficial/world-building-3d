import crypto from "node:crypto";
import { cookies } from "next/headers";

const SESSION_COOKIE = "ai_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    "dev-only-absolute-interiors-session-secret-change-in-production"
  );
}

export function getAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || "admin@absoluteinteriors.example",
    password: process.env.ADMIN_PASSWORD || "AbsoluteAdmin2026!",
  };
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminLogin(email: string, password: string): boolean {
  const expected = getAdminCredentials();
  return safeEqual(email.trim().toLowerCase(), expected.email.toLowerCase()) &&
    safeEqual(password, expected.password);
}

export function signSessionToken(email: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ email, exp, role: "admin" })).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): { email: string; role: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  if (!safeEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      email: string;
      exp: number;
      role: string;
    };
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return { email: parsed.email, role: parsed.role };
  } catch {
    return null;
  }
}

export async function getServerAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export const ADMIN_COOKIE_NAME = SESSION_COOKIE;
export const ADMIN_COOKIE_TTL = SESSION_TTL_SECONDS;
