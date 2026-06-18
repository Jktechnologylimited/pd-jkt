import { NextRequest, NextResponse } from "next/server";
import { sql, getInvoiceById } from "@/lib/db";
import { verifyTransaction } from "@/lib/flutterwave";

export const dynamic = "force-dynamic";

// Called when Flutterwave redirects the payer back to the invoice page.
// Webhooks are the primary source of truth, but webhooks can't reach localhost
// and may lag — this server-side verify confirms the charge reliably either way.
export async function GET(req: NextRequest) {
  if (!sql) return NextResponse.json({ ok: false }, { status: 500 });

  const transactionId = req.nextUrl.searchParams.get("transaction_id");
  const invoiceId     = req.nextUrl.searchParams.get("invoiceId");
  if (!transactionId || !invoiceId) return NextResponse.json({ ok: false, error: "Missing params" }, { status: 400 });

  const invoice = await getInvoiceById(invoiceId);
  if (!invoice) return NextResponse.json({ ok: false, error: "Invoice not found" }, { status: 404 });
  if (invoice.status === "paid") return NextResponse.json({ ok: true, status: "paid" });

  const tx = await verifyTransaction(transactionId);
  if (!tx || tx.status !== "successful") return NextResponse.json({ ok: false, status: tx?.status || "unverified" });

  // Confirm the money matches the invoice before marking paid.
  const total = Number(invoice.total || 0);
  if (Number(tx.amount) < total || tx.currency !== invoice.currency) {
    return NextResponse.json({ ok: false, error: "Amount/currency mismatch" }, { status: 400 });
  }

  await markPaid(invoice, tx.id, Number(tx.amount), tx.currency);
  return NextResponse.json({ ok: true, status: "paid" });
}

// Shared paid-marking used by both verify and webhook. Idempotent.
export async function markPaid(invoice: any, flwTxId: number | string, amountPaid: number, currency: string) {
  await sql`
    UPDATE invoices
    SET status = 'paid', amount_received = ${amountPaid}, paid_at = NOW(),
        flw_tx_id = ${String(flwTxId)}, updated_at = NOW()
    WHERE id = ${invoice.id} AND status <> 'paid'
  `;
  // One payment row per transaction id (idempotent guard).
  const existing = await sql`SELECT id FROM invoice_payments WHERE flw_tx_id = ${String(flwTxId)} LIMIT 1`;
  if (!existing[0]) {
    await sql`
      INSERT INTO invoice_payments (invoice_id, user_id, amount_paid, platform_fee, processor_fee, amount_settled, currency, flw_tx_ref, flw_tx_id, status, settlement_currency)
      VALUES (${invoice.id}, ${invoice.user_id}, ${amountPaid}, ${Number(invoice.platform_fee || 0)}, ${Number(invoice.processor_fee || 0)},
              ${amountPaid - Number(invoice.platform_fee || 0)}, ${currency}, ${invoice.flw_tx_ref || null}, ${String(flwTxId)}, 'successful',
              ${invoice.settlement_currency || currency})
    `;
  }
}
