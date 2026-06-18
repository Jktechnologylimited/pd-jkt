import { NextRequest, NextResponse } from "next/server";
import { getPayDeskSession } from "@/lib/auth";
import { getOrCreateUser, getInvoicesByUser, sql } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const session = await getPayDeskSession();
  if (!session?.email) return NextResponse.json({ invoices: [] }, { status: 401 });
  const user = await getOrCreateUser(session.id || session.email, session.email, session.name || "");
  if (!user) return NextResponse.json({ invoices: [] });
  const status = req.nextUrl.searchParams.get("status") || undefined;
  const invoices = await getInvoicesByUser(user.id, status);
  return NextResponse.json({ invoices });
}

export async function POST(req: NextRequest) {
  const session = await getPayDeskSession();
  if (!session?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await getOrCreateUser(session.id || session.email, session.email, session.name || "");
  if (!user || !sql) return NextResponse.json({ error: "Error" }, { status: 500 });
  try {
    const body = await req.json();
    const { clientName, clientEmail, clientPhone, clientAddress, clientId, title, notes, footer, dueDate, currency, taxPct, discountPct, items, type } = body;
    if (!clientName || !items?.length) return NextResponse.json({ error: "Client name and at least one item required" }, { status: 400 });
    const { calcInvoiceTotals, calcFees, getNextInvoiceNumber } = await import("@/lib/invoice-utils");
    const invoiceNumber = await getNextInvoiceNumber(user.id, user.invoice_prefix || "INV");
    const { subtotal, discount_amount, tax_amount, total } = calcInvoiceTotals(items, Number(taxPct||0), Number(discountPct||0));
    const { platform_fee } = calcFees(total, Number(user.platform_fee_pct||0.005));
    const rows = await sql`
      INSERT INTO invoices (user_id, client_id, type, invoice_number, status, currency, subtotal, tax_pct, tax_amount, discount_pct, discount_amount, total, platform_fee, client_name, client_email, client_phone, client_address, title, notes, footer, due_date, issued_date)
      VALUES (${user.id}, ${clientId||null}, ${type||"invoice"}, ${invoiceNumber}, 'draft', ${currency||"NGN"}, ${subtotal}, ${Number(taxPct||0)}, ${tax_amount}, ${Number(discountPct||0)}, ${discount_amount}, ${total}, ${platform_fee}, ${clientName}, ${clientEmail||null}, ${clientPhone||null}, ${clientAddress||null}, ${title||null}, ${notes||null}, ${footer||null}, ${dueDate||null}, CURRENT_DATE)
      RETURNING id
    `;
    const invoiceId = rows[0].id;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const amount = Number(item.quantity) * Number(item.unit_price);
      await sql`INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, amount, position) VALUES (${invoiceId}, ${item.description}, ${Number(item.quantity)}, ${Number(item.unit_price)}, ${amount}, ${i})`;
    }
    return NextResponse.json({ ok: true, id: invoiceId, invoiceNumber });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
