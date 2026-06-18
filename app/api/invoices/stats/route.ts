import { NextResponse } from "next/server";
import { getPayDeskSession } from "@/lib/auth";
import { getOrCreateUser, getUserStats } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const session = await getPayDeskSession();
  if (!session?.email) return NextResponse.json(null, { status: 401 });
  const user = await getOrCreateUser(session.id || session.email, session.email, session.name || "");
  if (!user) return NextResponse.json(null);
  const stats = await getUserStats(user.id);
  return NextResponse.json(stats);
}
