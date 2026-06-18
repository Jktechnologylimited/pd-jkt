import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getUserByEmail, createUser } from "@/lib/db";
import { createSessionToken, sessionCookieOptions, SESSION_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body" }, { status: 400 }); }

  const email        = String(body.email || "").trim().toLowerCase();
  const password     = String(body.password || "");
  const businessName = String(body.businessName || "").trim();
  const ownerName    = String(body.ownerName || businessName).trim();

  if (!email || !email.includes("@")) return NextResponse.json({ error: "A valid email is required" }, { status: 400 });
  if (password.length < 8)            return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  if (!businessName)                  return NextResponse.json({ error: "Business name is required" }, { status: 400 });

  const existing = await getUserByEmail(email);
  if (existing) return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({ email, passwordHash, businessName, ownerName });
  if (!user) return NextResponse.json({ error: "Could not create account. Try again." }, { status: 500 });

  const token = await createSessionToken({ id: user.id, email: user.email, name: user.owner_name || businessName });
  if (!token) return NextResponse.json({ error: "Could not start session" }, { status: 500 });

  const res = NextResponse.json({ ok: true, user: { id: user.id, email: user.email, businessName: user.business_name } });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return res;
}
