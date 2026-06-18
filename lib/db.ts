import { neon } from "@neondatabase/serverless";

const DATABASE_URL = process.env.DATABASE_URL || "";
export const sql = DATABASE_URL ? neon(DATABASE_URL) : null as any;

// ── USERS ─────────────────────────────────────────────────────────────────────
// PayDesk owns its own users now — no jktl_accounts join, no SSO dependency.

export async function getUserById(id: string) {
  if (!sql || !id) return null;
  try {
    const rows = await sql`SELECT * FROM invoice_users WHERE id = ${id} LIMIT 1`;
    return rows[0] || null;
  } catch { return null; }
}

export async function getUserByEmail(email: string) {
  if (!sql || !email) return null;
  try {
    const rows = await sql`SELECT * FROM invoice_users WHERE email = ${email.toLowerCase()} LIMIT 1`;
    return rows[0] || null;
  } catch { return null; }
}

export async function updateUser(id: string, f: Record<string, string | null>) {
  if (!sql || !id) return null;
  try {
    const rows = await sql`
      UPDATE invoice_users SET
        business_name       = COALESCE(${f.business_name ?? null},       business_name),
        owner_name          = COALESCE(${f.owner_name ?? null},          owner_name),
        phone               = COALESCE(${f.phone ?? null},               phone),
        address             = COALESCE(${f.address ?? null},             address),
        city                = COALESCE(${f.city ?? null},                city),
        country             = COALESCE(${f.country ?? null},             country),
        logo_url            = COALESCE(${f.logo_url ?? null},            logo_url),
        brand_color         = COALESCE(${f.brand_color ?? null},         brand_color),
        invoice_prefix      = COALESCE(${f.invoice_prefix ?? null},      invoice_prefix),
        currency            = COALESCE(${f.currency ?? null},            currency),
        tax_id              = COALESCE(${f.tax_id ?? null},              tax_id),
        flw_bank_code       = COALESCE(${f.flw_bank_code ?? null},       flw_bank_code),
        flw_account_no      = COALESCE(${f.flw_account_no ?? null},      flw_account_no),
        flw_account_name    = COALESCE(${f.flw_account_name ?? null},    flw_account_name),
        settlement_currency = COALESCE(${f.settlement_currency ?? null}, settlement_currency),
        flw_subaccount_id   = COALESCE(${f.flw_subaccount_id ?? null},   flw_subaccount_id),
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return rows[0] || null;
  } catch { return null; }
}

export async function createUser(input: {
  email: string;
  passwordHash: string;
  businessName: string;
  ownerName: string;
}) {
  if (!sql) return null;
  try {
    const rows = await sql`
      INSERT INTO invoice_users (business_name, owner_name, email, password_hash, plan, platform_fee_pct)
      VALUES (${input.businessName}, ${input.ownerName}, ${input.email.toLowerCase()}, ${input.passwordHash}, 'starter', 0.005)
      RETURNING *
    `;
    return rows[0];
  } catch { return null; }
}

// Compatibility shim for existing API routes that call getOrCreateUser with the
// session id. In standalone PayDesk the session id IS invoice_users.id, so this
// just resolves the user (by id, then email). It no longer creates SSO-linked
// rows; sign-up is the only path that creates accounts.
export async function getOrCreateUser(idOrEmail: string, email: string, _name: string) {
  if (!sql) return null;
  const byId = await getUserById(idOrEmail);
  if (byId) return byId;
  return await getUserByEmail(email);
}

// ── INVOICES / CLIENTS / STATS (unchanged) ─────────────────────────────────────

export async function getInvoiceById(id: string) {
  if (!sql) return null;
  try {
    const rows = await sql`SELECT * FROM invoices WHERE id = ${id} LIMIT 1`;
    return rows[0] || null;
  } catch { return null; }
}

export async function getInvoiceWithItems(id: string) {
  if (!sql) return null;
  try {
    const invoices = await sql`SELECT * FROM invoices WHERE id = ${id} LIMIT 1`;
    if (!invoices[0]) return null;
    const items = await sql`SELECT * FROM invoice_items WHERE invoice_id = ${id} ORDER BY position ASC`;
    return { ...invoices[0], items };
  } catch { return null; }
}

export async function getInvoicesByUser(userId: string, status?: string) {
  if (!sql) return [];
  try {
    if (status) {
      return await sql`SELECT * FROM invoices WHERE user_id = ${userId} AND status = ${status} ORDER BY created_at DESC`;
    }
    return await sql`SELECT * FROM invoices WHERE user_id = ${userId} ORDER BY created_at DESC LIMIT 100`;
  } catch { return []; }
}

export async function getClientsByUser(userId: string) {
  if (!sql) return [];
  try {
    return await sql`SELECT * FROM invoice_clients WHERE user_id = ${userId} ORDER BY name ASC`;
  } catch { return []; }
}

export async function getPaymentsByUser(userId: string) {
  if (!sql) return [];
  try {
    return await sql`
      SELECT p.*, i.invoice_number, i.client_name
      FROM invoice_payments p
      LEFT JOIN invoices i ON i.id = p.invoice_id
      WHERE p.user_id = ${userId}
      ORDER BY p.paid_at DESC
      LIMIT 100
    `;
  } catch { return []; }
}

export async function getEarningsSummary(userId: string) {
  if (!sql) return null;
  try {
    const rows = await sql`
      SELECT
        COUNT(*)                               AS payments,
        COALESCE(SUM(amount_paid), 0)          AS gross,
        COALESCE(SUM(platform_fee), 0)         AS platform_fees,
        COALESCE(SUM(processor_fee), 0)        AS processor_fees,
        COALESCE(SUM(amount_settled), 0)       AS net
      FROM invoice_payments
      WHERE user_id = ${userId} AND status = 'successful'
    `;
    return rows[0];
  } catch { return null; }
}

export async function getUserStats(userId: string) {
  if (!sql) return null;
  try {
    const rows = await sql`
      SELECT
        COUNT(*)                                         AS total_invoices,
        COUNT(*) FILTER (WHERE status = 'paid')          AS paid_invoices,
        COUNT(*) FILTER (WHERE status = 'sent')          AS sent_invoices,
        COUNT(*) FILTER (WHERE status = 'overdue')       AS overdue_invoices,
        COUNT(*) FILTER (WHERE status = 'draft')         AS draft_invoices,
        COALESCE(SUM(total) FILTER (WHERE status = 'paid'), 0)  AS total_earned,
        COALESCE(SUM(total) FILTER (WHERE status = 'sent' OR status = 'overdue'), 0) AS total_outstanding
      FROM invoices WHERE user_id = ${userId}
    `;
    return rows[0];
  } catch { return null; }
}
