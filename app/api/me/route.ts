import { NextRequest, NextResponse } from "next/server";
import { getPayDeskSession } from "@/lib/auth";
import { getUserById, getUserByEmail, updateUser } from "@/lib/db";
import { createSubaccount } from "@/lib/flutterwave";

export const dynamic = "force-dynamic";

async function currentUser() {
  const session = await getPayDeskSession();
  if (!session) return null;
  const user = session.id
    ? (await getUserById(session.id)) || (await getUserByEmail(session.email))
    : await getUserByEmail(session.email);
  return user || null;
}

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json(null, { status: 401 });
  return NextResponse.json(user);
}

// Update the merchant's own profile / branding / payout details.
// Only whitelisted fields are accepted — email, plan, fees, and account-level
// flags can never be changed here.
export async function PATCH(req: NextRequest) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid body" }, { status: 400 }); }

  const allowed = [
    "business_name", "owner_name", "phone", "address", "city", "country",
    "logo_url", "brand_color", "invoice_prefix", "currency", "tax_id",
    "flw_bank_code", "flw_account_no", "flw_account_name", "settlement_currency",
  ];
  const fields: Record<string, string | null> = {};
  for (const k of allowed) {
    if (k in body) fields[k] = body[k] == null ? null : String(body[k]);
  }

  let updated = await updateUser(user.id, fields);
  if (!updated) return NextResponse.json({ error: "Could not save settings" }, { status: 500 });

  // Non-custodial payouts: once a verified bank is on file and no subaccount yet,
  // create the merchant's Flutterwave subaccount so future payments settle to
  // them directly. Non-fatal — settings still save if this step fails.
  let payout_warning: string | undefined;
  if (updated.flw_account_no && updated.flw_bank_code && !updated.flw_subaccount_id) {
    const sub = await createSubaccount({
      account_bank: updated.flw_bank_code,
      account_number: updated.flw_account_no,
      business_name: updated.business_name || updated.owner_name || updated.email,
      business_mobile: updated.phone || "0000000000",
      business_email: updated.email,
      country: "NG",
      split_value: Number(updated.platform_fee_pct || 0.005),
    });
    if ("subaccount_id" in sub) {
      updated = (await updateUser(updated.id, { flw_subaccount_id: sub.subaccount_id })) || updated;
    } else {
      payout_warning = sub.error;
    }
  }

  return NextResponse.json({ ...updated, payout_warning });
}
