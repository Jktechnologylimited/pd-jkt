import { NextRequest, NextResponse } from "next/server";
import { sql, getInvoiceById } from "@/lib/db";
import { verifyTransaction, verifyWebhookSignature } from "@/lib/flutterwave";
import { markPaid } from "../verify/route";

export const dynamic = "force-dynamic";

// Flutterwave calls this when a charge settles (esp. bank transfer / USSD that
// complete after the redirect). Must verify the signature, then re-verify the
// transaction server-side before trusting it. Idempotent; returns 200 fast.
export async function POST(req: NextRequest) {
  if (!sql) return NextResponse.json({ status: "ignored" }, { status: 200 });

  const hashOk = verifyWebhookSignature(req.headers.get("verif-hash"));
  if (!hashOk) return NextResponse.json({ status: "unauthorized" }, { status: 401 });

  let event: any;
  try { event = await req.json(); } catch { return NextResponse.json({ status: "bad-json" }, { status: 200 }); }

  const data = event?.data || {};
  const flwTxId = data?.id;
  const status  = data?.status;
  if (!flwTxId || status !== "successful") return NextResponse.json({ status: "skipped" }, { status: 200 });

  // Re-verify against Flutterwave — never trust the webhook payload alone.
  const tx = await verifyTransaction(flwTxId);
  if (!tx || tx.status !== "successful") return NextResponse.json({ status: "unverified" }, { status: 200 });

  // Resolve the invoice from tx_ref (meta is also available as fallback).
  const txRef = tx.tx_ref || data?.tx_ref;
  let invoice = null;
  if (txRef) {
    const rows = await sql`SELECT * FROM invoices WHERE flw_tx_ref = ${txRef} LIMIT 1`;
    invoice = rows[0] || null;
  }
  if (!invoice && data?.meta?.invoiceId) invoice = await getInvoiceById(String(data.meta.invoiceId));
  if (!invoice) return NextResponse.json({ status: "no-invoice" }, { status: 200 });

  if (invoice.status === "paid") return NextResponse.json({ status: "already-paid" }, { status: 200 });

  const total = Number(invoice.total || 0);
  if (Number(tx.amount) < total || tx.currency !== invoice.currency) {
    return NextResponse.json({ status: "mismatch" }, { status: 200 });
  }

  await markPaid(invoice, tx.id, Number(tx.amount), tx.currency);
  return NextResponse.json({ status: "ok" }, { status: 200 });
}
