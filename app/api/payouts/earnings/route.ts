import { NextResponse } from "next/server";
import { getPayDeskSession } from "@/lib/auth";
import { getUserById, getUserByEmail, getPaymentsByUser, getEarningsSummary } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getPayDeskSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = session.id ? (await getUserById(session.id)) || (await getUserByEmail(session.email)) : await getUserByEmail(session.email);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [summary, payments] = await Promise.all([
    getEarningsSummary(user.id),
    getPaymentsByUser(user.id),
  ]);

  return NextResponse.json({
    summary,
    payments,
    currency: user.currency || "NGN",
    payout: {
      configured: Boolean(user.flw_account_no && user.flw_bank_code),
      connected: Boolean(user.flw_subaccount_id),
      account_name: user.flw_account_name || null,
      account_no: user.flw_account_no || null,
      settlement_currency: user.settlement_currency || "NGN",
    },
  });
}
