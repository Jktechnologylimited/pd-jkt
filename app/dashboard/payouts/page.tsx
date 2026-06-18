"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { fmtCurrency } from "@/lib/invoice-utils";

const sans = "'Plus Jakarta Sans',sans-serif";
const GOLD = "#C9A84C";

interface Payment { id: string; invoice_number?: string; client_name?: string; amount_paid: number; platform_fee: number; processor_fee: number; amount_settled: number; currency: string; status: string; paid_at: string; }
interface Summary { payments: number; gross: number; platform_fees: number; processor_fees: number; net: number; }
interface Payout { configured: boolean; connected?: boolean; account_name?: string | null; account_no?: string | null; settlement_currency?: string; }

function Card({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "16px 18px" }}>
      <p style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(226,232,240,0.4)", marginBottom: 8 }}>{label}</p>
      <p style={{ fontSize: "1.3rem", fontWeight: 800, color: accent ? GOLD : "#fff" }}>{value}</p>
    </div>
  );
}

export default function EarningsPage() {
  const [summary, setSummary]   = useState<Summary | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [currency, setCurrency] = useState("NGN");
  const [payout, setPayout]     = useState<Payout | null>(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    fetch("/api/payouts/earnings", { cache: "no-store" })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d) { setSummary(d.summary); setPayments(d.payments || []); setCurrency(d.currency || "NGN"); setPayout(d.payout); } setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ color: "rgba(226,232,240,0.4)", fontFamily: sans }}>Loading earnings…</p>;

  const gross = Number(summary?.gross || 0);
  const pfees = Number(summary?.platform_fees || 0);
  const net   = Number(summary?.net || 0);

  return (
    <div style={{ maxWidth: 820, fontFamily: sans }}>
      <h1 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#fff", marginBottom: 4 }}>Earnings</h1>
      <p style={{ fontSize: "0.85rem", color: "rgba(226,232,240,0.45)", marginBottom: 20 }}>Money received through PayDesk, and where it settles.</p>

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginBottom: 18 }}>
        <Card label="Gross received" value={fmtCurrency(gross, currency)} />
        <Card label="Platform fees" value={fmtCurrency(pfees, currency)} />
        <Card label="Net settled" value={fmtCurrency(net, currency)} accent />
        <Card label="Payments" value={String(summary?.payments || 0)} />
      </div>

      {/* Payout account status */}
      <div style={{ background: payout?.configured ? "rgba(16,185,129,0.08)" : "rgba(201,168,76,0.08)", border: `1px solid ${payout?.configured ? "rgba(52,211,153,0.25)" : "rgba(201,168,76,0.25)"}`, borderRadius: 12, padding: "14px 16px", marginBottom: 22, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        {payout?.connected ? (
          <p style={{ fontSize: "0.84rem", color: "rgba(226,232,240,0.8)" }}>
            ✓ Payments settle directly to <strong style={{ color: "#fff" }}>{payout.account_name}</strong> · {payout.account_no}
            <span style={{ color: "rgba(226,232,240,0.4)" }}> ({payout.settlement_currency}) — via Flutterwave, no manual withdrawal needed.</span>
          </p>
        ) : payout?.configured ? (
          <p style={{ fontSize: "0.84rem", color: "rgba(226,232,240,0.8)" }}>Bank saved, but payouts aren\u2019t connected yet. Re-save in Settings to finish connecting.</p>
        ) : (
          <p style={{ fontSize: "0.84rem", color: "rgba(226,232,240,0.8)" }}>No payout account set yet — add your bank so you can get paid.</p>
        )}
        <Link href="/dashboard/settings" style={{ fontSize: "0.78rem", fontWeight: 700, color: GOLD, textDecoration: "none", whiteSpace: "nowrap" }}>
          {payout?.configured ? "Change →" : "Set up →"}
        </Link>
      </div>

      {/* Payments list */}
      <h2 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginBottom: 12 }}>Payments received</h2>
      {payments.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 20px", background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.1)", borderRadius: 12 }}>
          <p style={{ color: "rgba(226,232,240,0.45)", fontSize: "0.85rem" }}>No payments yet. When a client pays an invoice, it shows here.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {payments.map(p => (
            <div key={p.id} style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "12px 15px", display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div>
                <p style={{ fontSize: "0.86rem", fontWeight: 600, color: "#fff" }}>{p.invoice_number || "Payment"}{p.client_name ? <span style={{ color: "rgba(226,232,240,0.4)", fontWeight: 500 }}> · {p.client_name}</span> : null}</p>
                <p style={{ fontSize: "0.72rem", color: "rgba(226,232,240,0.4)" }}>{p.paid_at ? new Date(p.paid_at).toLocaleDateString() : ""} · fee {fmtCurrency(Number(p.platform_fee || 0), p.currency || currency)}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: "0.9rem", fontWeight: 700, color: "#34D399" }}>{fmtCurrency(Number(p.amount_settled || p.amount_paid || 0), p.currency || currency)}</p>
                <p style={{ fontSize: "0.68rem", color: "rgba(226,232,240,0.35)" }}>of {fmtCurrency(Number(p.amount_paid || 0), p.currency || currency)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
