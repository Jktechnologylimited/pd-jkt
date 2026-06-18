import { NextResponse } from "next/server";
import { getPayDeskSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getPayDeskSession();
  if (!s) return NextResponse.json({ authenticated: false });
  return NextResponse.json({
    authenticated: true,
    email: s.email,
    name: s.name || null,
    id: s.id || null,
  });
}
