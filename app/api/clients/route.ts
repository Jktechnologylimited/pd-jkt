import { NextRequest, NextResponse } from "next/server";
import { getPayDeskSession } from "@/lib/auth";
import { getOrCreateUser, getClientsByUser, sql } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const session = await getPayDeskSession();
  if (!session?.email) return NextResponse.json({ clients: [] }, { status: 401 });
  const user = await getOrCreateUser(session.id||session.email, session.email, session.name||"");
  if (!user) return NextResponse.json({ clients: [] });
  const clients = await getClientsByUser(user.id);
  return NextResponse.json({ clients });
}
export async function POST(req: NextRequest) {
  const session = await getPayDeskSession();
  if (!session?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await getOrCreateUser(session.id||session.email, session.email, session.name||"");
  if (!user || !sql) return NextResponse.json({ error: "Error" }, { status: 500 });
  const { name, email, phone, address, city, country, company, notes } = await req.json();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });
  const rows = await sql`INSERT INTO invoice_clients (user_id,name,email,phone,address,city,country,company,notes) VALUES (${user.id},${name},${email||null},${phone||null},${address||null},${city||null},${country||"Nigeria"},${company||null},${notes||null}) RETURNING *`;
  return NextResponse.json({ ok: true, client: rows[0] });
}
