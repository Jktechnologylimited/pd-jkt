import { NextRequest, NextResponse } from "next/server";
import { getInvoiceWithItems, getUserById } from "@/lib/db";

export const dynamic = "force-dynamic";

// Public read for the client-facing invoice page. Returns only what the payer
// needs — invoice + line items + minimal merchant branding. No sensitive
// merchant fields (bank details, fees structure, etc.) are exposed.
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const invoice = await getInvoiceWithItems(id);
  if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const merchant = await getUserById(invoice.user_id);

  return NextResponse.json({
    invoice: {
      id: invoice.id,
      invoice_number: invoice.invoice_number,
      type: invoice.type,
      status: invoice.status,
      currency: invoice.currency,
      subtotal: invoice.subtotal,
      tax_pct: invoice.tax_pct,
      tax_amount: invoice.tax_amount,
      discount_pct: invoice.discount_pct,
      discount_amount: invoice.discount_amount,
      total: invoice.total,
      client_name: invoice.client_name,
      title: invoice.title,
      notes: invoice.notes,
      footer: invoice.footer,
      due_date: invoice.due_date,
      issued_date: invoice.issued_date,
      items: invoice.items,
    },
    merchant: merchant ? {
      business_name: merchant.business_name,
      logo_url: merchant.logo_url,
      brand_color: merchant.brand_color,
      email: merchant.email,
    } : null,
  });
}
