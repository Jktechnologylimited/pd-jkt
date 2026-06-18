"use client";
import { useEffect, useState, useCallback } from "react";
import { CURRENCIES } from "@/lib/invoice-utils";

const sans = "'Plus Jakarta Sans',sans-serif";
const GOLD = "#C9A84C";

const IS: React.CSSProperties = { width: "100%", padding: "9px 12px", background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.1)", borderRadius: 7, color: "#fff", fontSize: "0.85rem", outline: "none", fontFamily: sans };
const LS: React.CSSProperties = { display: "block", fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(226,232,240,0.4)", marginBottom: 5 };

const STABLECOIN_ON = process.env.NEXT_PUBLIC_STABLECOIN_ENABLED === "true";

interface Bank { code: string; name: string; }
type Form = Record<string, string>;

function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "20px 20px", marginBottom: 16 }}>
      <h2 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginBottom: desc ? 2 : 14 }}>{title}</h2>
      {desc && <p style={{ fontSize: "0.76rem", color: "rgba(226,232,240,0.4)", marginBottom: 14 }}>{desc}</p>}
      <div style={{ display: "grid", gap: 14 }}>{children}</div>
    </div>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label style={LS}>{label}</label>{children}</div>;
}
function Grid({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14 }}>{children}</div>;
}

export default function SettingsPage() {
  const [form, setForm]       = useState<Form>({});
  const [email, setEmail]     = useState("");
  const [banks, setBanks]     = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [banksError, setBanksError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [msg, setMsg]         = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then(r => r.ok ? r.json() : null)
      .then((u) => {
        if (u) {
          setEmail(u.email || "");
          setConnected(Boolean(u.flw_subaccount_id));
          setForm({
            business_name: u.business_name || "", owner_name: u.owner_name || "",
            phone: u.phone || "", address: u.address || "", city: u.city || "", country: u.country || "Nigeria",
            tax_id: u.tax_id || "", logo_url: u.logo_url || "", brand_color: u.brand_color || "#060E2A",
            invoice_prefix: u.invoice_prefix || "INV", currency: u.currency || "NGN",
            flw_bank_code: u.flw_bank_code || "", flw_account_no: u.flw_account_no || "",
            flw_account_name: u.flw_account_name || "", settlement_currency: u.settlement_currency || "NGN",
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));

    fetch("/api/payouts/banks?country=NG", { cache: "no-store" })
      .then(r => r.json()).then(d => { setBanks(d.banks || []); if (d.error) setBanksError(d.error); }).catch(() => {});
  }, []);

  const verifyAccount = useCallback(async () => {
    if (!form.flw_account_no || !form.flw_bank_code) { setMsg({ kind: "err", text: "Pick a bank and enter an account number first." }); return; }
    setVerifying(true); setMsg(null);
    try {
      const res  = await fetch("/api/payouts/resolve-account", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ account_number: form.flw_account_no, account_bank: form.flw_bank_code }),
      });
      const data = await res.json();
      if (!res.ok) { setMsg({ kind: "err", text: data.error || "Could not verify account" }); }
      else { set("flw_account_name", data.account_name); setMsg({ kind: "ok", text: `Verified: ${data.account_name}` }); }
    } catch { setMsg({ kind: "err", text: "Network error verifying account" }); }
    setVerifying(false);
  }, [form.flw_account_no, form.flw_bank_code]);

  async function save() {
    setSaving(true); setMsg(null);
    try {
      const res = await fetch("/api/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) { setMsg({ kind: "err", text: d.error || "Could not save" }); }
      else if (d.payout_warning) { setMsg({ kind: "err", text: `Settings saved, but payouts couldn\u2019t connect: ${d.payout_warning}` }); }
      else { setConnected(Boolean(d.flw_subaccount_id)); setMsg({ kind: "ok", text: connected || d.flw_subaccount_id ? "Settings saved. Payouts connected." : "Settings saved." }); }
    } catch { setMsg({ kind: "err", text: "Network error" }); }
    setSaving(false);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (loading) return <p style={{ color: "rgba(226,232,240,0.4)", fontFamily: sans }}>Loading settings…</p>;

  const settlementOptions = STABLECOIN_ON
    ? [...CURRENCIES.map(c => c.code), "USDC", "USDT"]
    : CURRENCIES.map(c => c.code);

  return (
    <div style={{ maxWidth: 720, fontFamily: sans }}>
      <h1 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#fff", marginBottom: 4 }}>Settings</h1>
      <p style={{ fontSize: "0.85rem", color: "rgba(226,232,240,0.45)", marginBottom: 20 }}>Your business profile, branding, and where you get paid.</p>

      {msg && (
        <div style={{ marginBottom: 16, padding: "11px 14px", borderRadius: 9, fontSize: "0.83rem",
          background: msg.kind === "ok" ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.1)",
          border: `1px solid ${msg.kind === "ok" ? "rgba(52,211,153,0.3)" : "rgba(239,68,68,0.3)"}`,
          color: msg.kind === "ok" ? "#34D399" : "#F87171" }}>
          {msg.text}
        </div>
      )}

      <Section title="Business profile">
        <Grid>
          <Field label="Business name"><input style={IS} value={form.business_name || ""} onChange={e => set("business_name", e.target.value)} /></Field>
          <Field label="Your name"><input style={IS} value={form.owner_name || ""} onChange={e => set("owner_name", e.target.value)} /></Field>
        </Grid>
        <Field label="Email (sign-in — cannot be changed here)">
          <input style={{ ...IS, opacity: 0.6, cursor: "not-allowed" }} value={email} disabled />
        </Field>
        <Grid>
          <Field label="Phone"><input style={IS} value={form.phone || ""} onChange={e => set("phone", e.target.value)} /></Field>
          <Field label="Tax ID (optional)"><input style={IS} value={form.tax_id || ""} onChange={e => set("tax_id", e.target.value)} /></Field>
        </Grid>
        <Field label="Address"><input style={IS} value={form.address || ""} onChange={e => set("address", e.target.value)} /></Field>
        <Grid>
          <Field label="City"><input style={IS} value={form.city || ""} onChange={e => set("city", e.target.value)} /></Field>
          <Field label="Country"><input style={IS} value={form.country || ""} onChange={e => set("country", e.target.value)} /></Field>
        </Grid>
      </Section>

      <Section title="Branding" desc="Shown on your invoices and the payment page your clients see.">
        <Field label="Logo URL"><input style={IS} value={form.logo_url || ""} onChange={e => set("logo_url", e.target.value)} placeholder="https://…/logo.png" /></Field>
        <Field label="Brand color">
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input type="color" value={form.brand_color || "#060E2A"} onChange={e => set("brand_color", e.target.value)} style={{ width: 44, height: 38, background: "none", border: "1.5px solid rgba(255,255,255,0.1)", borderRadius: 7, cursor: "pointer" }} />
            <input style={IS} value={form.brand_color || ""} onChange={e => set("brand_color", e.target.value)} />
          </div>
        </Field>
      </Section>

      <Section title="Invoice defaults">
        <Grid>
          <Field label="Invoice prefix"><input style={IS} value={form.invoice_prefix || ""} onChange={e => set("invoice_prefix", e.target.value)} placeholder="INV" /></Field>
          <Field label="Default currency">
            <select style={IS} value={form.currency || "NGN"} onChange={e => set("currency", e.target.value)}>
              {CURRENCIES.map(c => <option key={c.code} value={c.code} style={{ background: "#0b1430" }}>{c.label}</option>)}
            </select>
          </Field>
        </Grid>
      </Section>

      <Section title={connected ? "Payout account · connected \u2713" : "Payout account"} desc="Where Flutterwave settles your money. Verify the account, then Save to connect direct payouts.">
        <Field label="Bank">
          <select style={IS} value={form.flw_bank_code || ""} onChange={e => set("flw_bank_code", e.target.value)}>
            <option value="" style={{ background: "#0b1430" }}>{banks.length ? "Select a bank…" : "Add FLW_SECRET_KEY to load banks"}</option>
            {banks.map(b => <option key={b.code} value={b.code} style={{ background: "#0b1430" }}>{b.name}</option>)}
          </select>
          {banksError && <p style={{ fontSize: "0.72rem", color: "#F87171", marginTop: 6 }}>Couldn\u2019t load banks: {banksError}</p>}
        </Field>
        <Grid>
          <Field label="Account number"><input style={IS} value={form.flw_account_no || ""} onChange={e => set("flw_account_no", e.target.value)} inputMode="numeric" /></Field>
          <Field label="Account name">
            <div style={{ display: "flex", gap: 8 }}>
              <input style={{ ...IS, flex: 1 }} value={form.flw_account_name || ""} onChange={e => set("flw_account_name", e.target.value)} placeholder="Verify to fill" />
              <button onClick={verifyAccount} disabled={verifying}
                style={{ padding: "0 14px", borderRadius: 7, border: "1px solid rgba(201,168,76,0.4)", background: "rgba(201,168,76,0.1)", color: GOLD, fontWeight: 700, fontSize: "0.78rem", cursor: verifying ? "default" : "pointer", whiteSpace: "nowrap" }}>
                {verifying ? "…" : "Verify"}
              </button>
            </div>
          </Field>
        </Grid>
        <Field label="Settlement currency">
          <select style={IS} value={form.settlement_currency || "NGN"} onChange={e => set("settlement_currency", e.target.value)}>
            {settlementOptions.map(c => <option key={c} value={c} style={{ background: "#0b1430" }}>{c}</option>)}
          </select>
        </Field>
        {!STABLECOIN_ON && (
          <p style={{ fontSize: "0.72rem", color: "rgba(226,232,240,0.35)" }}>
            Stablecoin settlement (USDC/USDT) appears here once your Flutterwave account is approved for stablecoin balances.
          </p>
        )}
      </Section>

      <button onClick={save} disabled={saving}
        style={{ padding: "13px 28px", borderRadius: 9, border: "none", background: saving ? "rgba(201,168,76,0.5)" : GOLD, color: "#060E2A", fontWeight: 800, fontSize: "0.88rem", cursor: saving ? "default" : "pointer", fontFamily: sans }}>
        {saving ? "Saving…" : "Save settings"}
      </button>
    </div>
  );
}
