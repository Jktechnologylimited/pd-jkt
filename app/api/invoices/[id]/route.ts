import { NextRequest, NextResponse } from "next/server";
import { getPayDeskSession } from "@/lib/auth";
import { getUserById, getUserByEmail, getInvoiceWithItems, sql } from "@/lib/db";

export const dynamic = "force-dynamic";

async function ownerOf(reqHasSession: Awaited<ReturnType<typeof getPayDeskSession>>) {
  if (!reqHasSession) return null;
  return reqHasSession.id
    ? (await getUserById(reqHasSession.id)) || (await getUserByEmail(reqHasSession.email))
    : await getUserByEmail(reqHasSession.email);
}

// Authed owner view of a single invoice (full detail + items).
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await ownerOf(await getPayDeskSession());
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const invoice = await getInvoiceWithItems(id);
  if (!invoice || invoice.user_id !== user.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ invoice });
}

// Delete — drafts only.
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await ownerOf(await getPayDeskSession());
  if (!user || !sql) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await sql`SELECT user_id, status FROM invoices WHERE id = ${id} LIMIT 1`;
  const inv = rows[0];
  if (!inv || inv.user_id !== user.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (inv.status !== "draft") return NextResponse.json({ error: "Only drafts can be deleted" }, { status: 400 });

  await sql`DELETE FROM invoice_items WHERE invoice_id = ${id}`;
  await sql`DELETE FROM invoices WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
