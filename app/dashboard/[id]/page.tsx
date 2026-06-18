"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { fmtCurrency, STATUS_COLORS } from "@/lib/invoice-utils";

const sans = "'Plus Jakarta Sans',sans-serif";
const GOLD = "#C9A84C";

interface Item { description: string; quantity: number; unit_price: number; amount: number; }
interface Invoice {
  id: string; invoice_number: string; type: string; status: string; currency: string;
  subtotal: number; tax_pct: number; tax_amount: number; discount_pct: number; discount_amount: number; total: number;
  client_name: string; client_email?: string; client_phone?: string; title?: string; notes?: string;
  due_date?: string; issued_date?: string; amount_received?: number; flw_payment_link?: string; items: Item[];
}

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id || "");
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [busy, setBusy]       = useState(false);
  const [copied, setCopied]   = useState(false);

  const load = useCallback(async () => {
    try {
      const res  = await fetch(`/api/invoices/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Could not load invoice"); setLoading(false); return; }
      setInvoice(data.invoice); setLoading(false);
    } catch { setError("Network error"); setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const payLink = typeof window !== "undefined" ? `${window.location.origin}/invoice/${id}` : `/invoice/${id}`;

  async function copyLink() {
    try { await navigator.clipboard.writeText(payLink); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  }
  async function markSent() {
    setBusy(true);
    try { await fetch(`/api/invoices/${id}/send`, { method: "POST" }); await load(); } catch {}
    setBusy(false);
  }
  async function del() {
    if (!confirm("Delete this draft? This cannot be undone.")) return;
    setBusy(true);
    try { const r = await fetch(`/api/invoices/${id}`, { method: "DELETE" }); if (r.ok) { router.push("/dashboard"); return; } } catch {}
    setBusy(false);
  }

  if (loading) return <p style={{ color: "rgba(226,232,240,0.4)", fontFamily: sans }}>Loading…</p>;
  if (error || !invoice) return (
    <div style={{ fontFamily: sans }}>
      <p style={{ color: "rgba(226,232,240,0.6)", marginBottom: 12 }}>{error || "Invoice not found"}</p>
      <Link href="/dashboard" style={{ color: GOLD, fontSize: "0.85rem" }}>← Back to dashboard</Link>
    </div>
  );

  const cur = invoice.currency;
  const sc  = STATUS_COLORS[invoice.status] || STATUS_COLORS.draft;
  const isDraft = invoice.status === "draft";
  const isEstimate = invoice.type === "estimate";
  const paid = invoice.status === "paid";

  return (
    <div style={{ maxWidth: 720, fontFamily: sans }}>
      <Link href="/dashboard" style={{ color: "rgba(226,232,240,0.45)", fontSize: "0.8rem", textDecoration: "none" }}>← Dashboard</Link>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, margin: "12px 0 18px", flexWrap: "wrap" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>{invoice.invoice_number}</h1>
          <p style={{ fontSize: "0.82rem", color: "rgba(226,232,240,0.45)" }}>
            {isEstimate ? "Estimate" : "Invoice"} for {invoice.client_name}
          </p>
        </div>
        <span style={{ background: sc.bg, color: sc.color, fontSize: "0.7rem", fontWeight: 700, padding: "5px 12px", borderRadius: 20, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          {invoice.status}
        </span>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
        {!isEstimate && !paid && (
          <button onClick={copyLink} style={btn(GOLD, "#060E2A")}>{copied ? "Copied ✓" : "Copy pay link"}</button>
        )}
        {!isEstimate && !paid && (
          <a href={payLink} target="_blank" rel="noopener noreferrer" style={{ ...btnGhost(), textDecoration: "none", display: "inline-flex", alignItems: "center" }}>Open pay page ↗</a>
        )}
        {isDraft && <button onClick={markSent} disabled={busy} style={btnGhost()}>{busy ? "…" : "Mark as sent"}</button>}
        {isDraft && <button onClick={del} disabled={busy} style={{ ...btnGhost(), color: "#F87171", borderColor: "rgba(239,68,68,0.3)" }}>Delete</button>}
      </div>

      {/* Pay link hint */}
      {!isEstimate && !paid && (
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 9, padding: "10px 12px", marginBottom: 18, fontSize: "0.74rem", color: "rgba(226,232,240,0.5)", wordBreak: "break-all" }}>
          Share this link with {invoice.client_name}: <span style={{ color: GOLD }}>{payLink}</span>
        </div>
      )}

      {/* Invoice card */}
      <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "22px" }}>
        {invoice.title && <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#fff", marginBottom: 4 }}>{invoice.title}</h2>}
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap", fontSize: "0.78rem", color: "rgba(226,232,240,0.5)", marginBottom: 16 }}>
          {invoice.issued_date && <span>Issued {invoice.issued_date}</span>}
          {invoice.due_date && <span>Due {invoice.due_date}</span>}
          {invoice.client_email && <span>{invoice.client_email}</span>}
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          {invoice.items?.map((it, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "11px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <div><p style={{ fontSize: "0.86rem", color: "#fff" }}>{it.description}</p>
                <p style={{ fontSize: "0.72rem", color: "rgba(226,232,240,0.4)" }}>{it.quantity} × {fmtCurrency(it.unit_price, cur)}</p></div>
              <p style={{ fontSize: "0.86rem", color: "#fff", whiteSpace: "nowrap" }}>{fmtCurrency(it.amount, cur)}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 14, fontSize: "0.84rem" }}>
          <RowKV label="Subtotal" value={fmtCurrency(invoice.subtotal, cur)} />
          {Number(invoice.discount_amount) > 0 && <RowKV label={`Discount (${invoice.discount_pct}%)`} value={"-" + fmtCurrency(invoice.discount_amount, cur)} />}
          {Number(invoice.tax_amount) > 0 && <RowKV label={`Tax (${invoice.tax_pct}%)`} value={fmtCurrency(invoice.tax_amount, cur)} />}
          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 12, marginTop: 8, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
            <span style={{ fontWeight: 700, color: "#fff" }}>Total</span>
            <span style={{ fontWeight: 800, color: GOLD, fontSize: "1.05rem" }}>{fmtCurrency(invoice.total, cur)}</span>
          </div>
          {paid && <p style={{ textAlign: "right", color: "#34D399", fontSize: "0.78rem", marginTop: 6 }}>Paid {invoice.amount_received ? fmtCurrency(invoice.amount_received, cur) : ""} ✓</p>}
        </div>

        {invoice.notes && <p style={{ fontSize: "0.78rem", color: "rgba(226,232,240,0.45)", marginTop: 16, whiteSpace: "pre-wrap" }}>{invoice.notes}</p>}
      </div>
    </div>
  );
}

function RowKV({ label, value }: { label: string; value: string }) {
  return <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", color: "rgba(226,232,240,0.6)" }}><span>{label}</span><span>{value}</span></div>;
}
function btn(bg: string, color: string): React.CSSProperties {
  return { padding: "9px 18px", borderRadius: 8, border: "none", background: bg, color, fontWeight: 700, fontSize: "0.8rem", cursor: "pointer", fontFamily: sans };
}
function btnGhost(): React.CSSProperties {
  return { padding: "9px 18px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.04)", color: "rgba(226,232,240,0.8)", fontWeight: 600, fontSize: "0.8rem", cursor: "pointer", fontFamily: sans };
}
