import { NextRequest, NextResponse } from "next/server";
import { getPayDeskSession } from "@/lib/auth";
import { getUserById, getUserByEmail, sql } from "@/lib/db";

export const dynamic = "force-dynamic";

// Mark an invoice as sent (draft -> sent). Email/WhatsApp delivery is a later
// add-on; for now this records that the invoice is live and awaiting payment.
export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getPayDeskSession();
  const user = session ? (session.id ? (await getUserById(session.id)) || (await getUserByEmail(session.email)) : await getUserByEmail(session.email)) : null;
  if (!user || !sql) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await sql`SELECT user_id FROM invoices WHERE id = ${id} LIMIT 1`;
  if (!rows[0] || rows[0].user_id !== user.id) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await sql`
    UPDATE invoices
    SET status = CASE WHEN status = 'draft' THEN 'sent' ELSE status END,
        sent_at = COALESCE(sent_at, NOW()), updated_at = NOW()
    WHERE id = ${id} AND user_id = ${user.id}
  `;
  return NextResponse.json({ ok: true });
}
