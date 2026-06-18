import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return res;
}

export async function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/auth", req.url));
  res.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return res;
}
