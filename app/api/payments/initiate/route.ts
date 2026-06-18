import { NextRequest, NextResponse } from "next/server";
import { sql, getInvoiceWithItems, getUserById } from "@/lib/db";
import { createPaymentLink } from "@/lib/flutterwave";

export const dynamic = "force-dynamic";

// Public: a client opens an invoice link and taps "Pay". No auth — the invoice
// id is the capability. We still guard against paying an already-paid invoice.
export async function POST(req: NextRequest) {
  if (!sql) return NextResponse.json({ error: "Server not configured" }, { status: 500 });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid body" }, { status: 400 }); }
  const invoiceId = String(body.invoiceId || "");
  if (!invoiceId) return NextResponse.json({ error: "invoiceId required" }, { status: 400 });

  const invoice = await getInvoiceWithItems(invoiceId);
  if (!invoice) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  if (invoice.status === "paid") return NextResponse.json({ error: "This invoice is already paid" }, { status: 409 });
  if (invoice.type === "estimate") return NextResponse.json({ error: "Estimates cannot be paid" }, { status: 400 });

  const merchant = await getUserById(invoice.user_id);
  const total    = Number(invoice.total || 0);
  if (total <= 0) return NextResponse.json({ error: "Invoice total is zero" }, { status: 400 });

  // Non-custodial split: the merchant receives exactly (total - platform fee)
  // straight to their bank via their subaccount; PayDesk keeps the platform fee.
  const platformFee    = Number(invoice.platform_fee || 0);
  const merchantAmount = Math.max(total - platformFee, 0);
  const subaccounts = merchant?.flw_subaccount_id
    ? [{ id: merchant.flw_subaccount_id, transaction_charge_type: "flat_subaccount", transaction_charge: merchantAmount }]
    : undefined;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
  // Unique tx_ref per attempt (Flutterwave rejects reused refs).
  const txRef  = `PD-${String(invoiceId).slice(0, 8)}-${Date.now()}`;

  const result = await createPaymentLink({
    txRef,
    amount: total,
    currency: invoice.currency || "NGN",
    redirectUrl: `${appUrl}/invoice/${invoiceId}?verify=1`,
    customer: {
      email: invoice.client_email || "no-reply@paydesk.app",
      name: invoice.client_name || undefined,
      phonenumber: invoice.client_phone || undefined,
    },
    title: merchant?.business_name ? `${merchant.business_name} — ${invoice.invoice_number}` : "PayDesk Invoice",
    logo: merchant?.logo_url || undefined,
    meta: { invoiceId, invoiceNumber: invoice.invoice_number },
    subaccounts,
  });

  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 502 });

  // Record the attempt; flip draft -> sent so it shows as awaiting payment.
  try {
    await sql`
      UPDATE invoices
      SET flw_tx_ref = ${txRef}, flw_payment_link = ${result.link},
          status = CASE WHEN status = 'draft' THEN 'sent' ELSE status END,
          sent_at = COALESCE(sent_at, NOW()), updated_at = NOW()
      WHERE id = ${invoiceId}
    `;
  } catch { /* non-fatal: link still works */ }

  return NextResponse.json({ link: result.link });
}
