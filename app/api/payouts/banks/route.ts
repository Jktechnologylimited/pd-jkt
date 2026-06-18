import { NextRequest, NextResponse } from "next/server";
import { getPayDeskSession } from "@/lib/auth";
import { listBanks } from "@/lib/flutterwave";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getPayDeskSession();
  if (!session) return NextResponse.json({ banks: [], error: "Not signed in" }, { status: 401 });
  const country = req.nextUrl.searchParams.get("country") || "NG";
  const { banks, error } = await listBanks(country);
  return NextResponse.json({ banks, error });
}
