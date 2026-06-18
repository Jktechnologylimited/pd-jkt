// ── Flutterwave v3 integration ────────────────────────────────────────────────
// PayDesk is non-custodial: Flutterwave holds funds and is the source of truth.
// PayDesk only initiates payments and mirrors Flutterwave's verified state.
//
// v3 is Flutterwave's stable production API (v4 is in beta as of 2026).
// Stablecoin (USDC/USDT) settlement is an account-level capability that requires
// merchant KYC/KYB approval — it is NOT a separate checkout endpoint. PayDesk
// records the merchant's settlement-currency preference and reflects whatever
// Flutterwave settles; it does not build a crypto checkout.

const FLW_BASE = "https://api.flutterwave.com/v3";

function secret(): string {
  return process.env.FLW_SECRET_KEY || "";
}

export interface CreateLinkParams {
  txRef: string;            // must be unique per attempt
  amount: number;
  currency: string;
  redirectUrl: string;
  customer: { email: string; name?: string; phonenumber?: string };
  title?: string;
  logo?: string;
  meta?: Record<string, unknown>;
  subaccounts?: Array<{ id: string; transaction_charge_type?: string; transaction_charge?: number }>;
}

export async function createPaymentLink(
  p: CreateLinkParams
): Promise<{ link: string } | { error: string }> {
  const key = secret();
  if (!key) return { error: "FLW_SECRET_KEY is not configured" };

  try {
    const res = await fetch(`${FLW_BASE}/payments`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        tx_ref: p.txRef,
        amount: p.amount,
        currency: p.currency,
        redirect_url: p.redirectUrl,
        customer: p.customer,
        customizations: { title: p.title || "PayDesk Invoice", logo: p.logo },
        meta: p.meta || {},
        ...(p.subaccounts && p.subaccounts.length ? { subaccounts: p.subaccounts } : {}),
      }),
    });
    const data = await res.json();
    if (data?.status === "success" && data?.data?.link) return { link: data.data.link };
    return { error: data?.message || "Flutterwave did not return a payment link" };
  } catch (e) {
    return { error: String(e) };
  }
}

export interface VerifiedTransaction {
  id: number;
  status: string;          // "successful" on success
  tx_ref: string;
  amount: number;
  currency: string;
  charged_amount?: number;
  app_fee?: number;
}

// Source of truth — always verify server-side before marking an invoice paid.
export async function verifyTransaction(
  transactionId: string | number
): Promise<VerifiedTransaction | null> {
  const key = secret();
  if (!key) return null;
  try {
    const res = await fetch(`${FLW_BASE}/transactions/${transactionId}/verify`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    const data = await res.json();
    if (data?.status === "success" && data?.data) return data.data as VerifiedTransaction;
    return null;
  } catch {
    return null;
  }
}

// Webhook authenticity: Flutterwave sends your secret hash in the verif-hash
// header. Compare against FLW_WEBHOOK_HASH (set the same value in the dashboard).
export function verifyWebhookSignature(headerHash: string | null | undefined): boolean {
  const expected = process.env.FLW_WEBHOOK_HASH || "";
  if (!expected || !headerHash) return false;
  return headerHash === expected;
}

// ── Payout setup helpers (also reused by the Earnings/Payouts step) ───────────

export interface Bank { id?: number; code: string; name: string; }

export async function listBanks(country = "NG"): Promise<{ banks: Bank[]; error?: string }> {
  const key = secret();
  if (!key) return { banks: [], error: "FLW_SECRET_KEY is not set on the server. If you just added it to .env.local, restart `npm run dev`." };
  try {
    const res  = await fetch(`${FLW_BASE}/banks/${country}`, { headers: { Authorization: `Bearer ${key}` } });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.status === "success" && Array.isArray(data.data)) return { banks: data.data as Bank[] };
    return { banks: [], error: `Flutterwave responded ${res.status}: ${data?.message || "unexpected response"}` };
  } catch (e) {
    return { banks: [], error: `Could not reach Flutterwave: ${String(e)}` };
  }
}

export async function resolveAccount(
  accountNumber: string,
  bankCode: string
): Promise<{ account_name: string } | { error: string }> {
  const key = secret();
  if (!key) return { error: "FLW_SECRET_KEY is not configured" };
  try {
    const res = await fetch(`${FLW_BASE}/accounts/resolve`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ account_number: accountNumber, account_bank: bankCode }),
    });
    const data = await res.json();
    if (data?.status === "success" && data?.data?.account_name) return { account_name: data.data.account_name };
    return { error: data?.message || "Could not verify account" };
  } catch (e) {
    return { error: String(e) };
  }
}


// ── Subaccounts (Option A: non-custodial split settlement) ────────────────────
// Each merchant gets a subaccount linked to their verified bank. At charge time
// we split so the merchant's share settles directly to their bank via
// Flutterwave — PayDesk never holds it. Returns data.subaccount_id ("RS_...").
export async function createSubaccount(p: {
  account_bank: string;
  account_number: string;
  business_name: string;
  business_mobile?: string;
  business_email?: string;
  country?: string;
  split_value: number; // default platform commission (we override per-charge anyway)
}): Promise<{ subaccount_id: string } | { error: string }> {
  const key = secret();
  if (!key) return { error: "FLW_SECRET_KEY is not configured" };
  try {
    const res = await fetch(`${FLW_BASE}/subaccounts`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        account_bank: p.account_bank,
        account_number: p.account_number,
        business_name: p.business_name,
        business_mobile: p.business_mobile || "0000000000",
        business_email: p.business_email,
        country: p.country || "NG",
        split_type: "percentage",
        split_value: p.split_value,
      }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.status === "success" && data?.data?.subaccount_id) {
      return { subaccount_id: data.data.subaccount_id };
    }
    return { error: data?.message || `Flutterwave responded ${res.status}` };
  } catch (e) {
    return { error: String(e) };
  }
}
