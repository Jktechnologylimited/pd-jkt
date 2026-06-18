import { cookies } from "next/headers";
import { EncryptJWT, jwtDecrypt } from "jose";
import { createHash } from "crypto";

// ── PayDesk standalone session ────────────────────────────────────────────────
// PayDesk no longer depends on accounts.jktl.com.ng SSO. It issues and reads its
// own encrypted (JWE) session cookie, signed with AUTH_SECRET.

export const SESSION_COOKIE = "paydesk-session";
export const MAX_AGE = 60 * 60 * 24 * 30; // 30 days (seconds)

export interface PayDeskSession {
  id: string;
  email: string;
  name: string;
}

// Derive a stable 32-byte key for A256GCM direct encryption from AUTH_SECRET.
function sessionKey(): Uint8Array | null {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;
  return new Uint8Array(createHash("sha256").update(secret).digest());
}

export async function createSessionToken(s: PayDeskSession): Promise<string | null> {
  const key = sessionKey();
  if (!key) return null;
  return await new EncryptJWT({ email: s.email, name: s.name })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setSubject(s.id)
    .setIssuedAt()
    .setExpirationTime("30d")
    .encrypt(key);
}

async function decode(token: string): Promise<PayDeskSession | null> {
  const key = sessionKey();
  if (!key) return null;
  try {
    const { payload } = await jwtDecrypt(token, key);
    const email = (payload.email as string) || null;
    if (!email) return null;
    return {
      id: (payload.sub as string) || "",
      email,
      name: (payload.name as string) || "",
    };
  } catch {
    return null;
  }
}

// Server-side: read the session from the request cookies (works in route
// handlers, server components, and server actions).
export async function getPayDeskSession(): Promise<PayDeskSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return decode(token);
}

export function sessionCookieOptions(maxAge: number = MAX_AGE) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

// Client-side helper — calls the session API.
export async function getClientSession(): Promise<PayDeskSession | null> {
  try {
    const res = await fetch("/api/auth/session", { cache: "no-store" });
    const data = await res.json();
    if (!data.authenticated || !data.email) return null;
    return { id: data.id || "", email: data.email, name: data.name || "" };
  } catch {
    return null;
  }
}
