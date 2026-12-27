import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { UserRole } from "@/types/domain";

export const ADMIN_COOKIE_NAME = "wb_admin_session";
export const CLIENT_COOKIE_NAME = "wb_client_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12;

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    "dev-only-world-builders-session-secret-change-in-production"
  );
}

export function hashPassword(password: string, salt?: string): string {
  const actualSalt = salt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, actualSalt, 64).toString("hex");
  return `${actualSalt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface SessionPayload {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  if (!safeEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isStaffRole(role: UserRole): boolean {
  return role === "super_admin" || role === "admin" || role === "strategist" || role === "developer";
}

export async function getServerAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session || !isStaffRole(session.role)) return null;
  return session;
}

export async function getServerClientSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CLIENT_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session) return null;
  return session;
}

export function getEnvAdminFallbackCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || "admin@worldbuilders.agency",
    password: process.env.ADMIN_PASSWORD || "WorldBuildersAdmin2026!",
  };
}

export function getEnvClientDemoCredentials() {
  return {
    email: process.env.CLIENT_DEMO_EMAIL || "client@horizonconcept.example",
    password: process.env.CLIENT_DEMO_PASSWORD || "ClientPortal2026!",
  };
}
