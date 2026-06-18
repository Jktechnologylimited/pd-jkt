import { NextRequest, NextResponse } from "next/server";
import { getPayDeskSession } from "@/lib/auth";
import { resolveAccount } from "@/lib/flutterwave";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const session = await getPayDeskSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid body" }, { status: 400 }); }

  const accountNumber = String(body.account_number || "");
  const bankCode      = String(body.account_bank || "");
  if (!accountNumber || !bankCode) return NextResponse.json({ error: "Account number and bank are required" }, { status: 400 });

  const result = await resolveAccount(accountNumber, bankCode);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 422 });
  return NextResponse.json(result);
}
