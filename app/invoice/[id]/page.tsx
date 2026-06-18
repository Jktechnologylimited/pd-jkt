"use client";
import { Suspense, useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";

const NAVY = "#060E2A";
const GOLD = "#C9A84C";

function fmt(amount: number, currency: string) {
  const n = Number(amount || 0);
  if (currency === "NGN") return "₦" + n.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (currency === "USD") return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (currency === "GBP") return "£" + n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${currency} ${n.toFixed(2)}`;
}

interface Item { description: string; quantity: number; unit_price: number; amount: number; }
interface Invoice {
  id: string; invoice_number: string; type: string; status: string; currency: string;
  subtotal: number; tax_pct: number; tax_amount: number; discount_pct: number; discount_amount: number;
  total: number; client_name: string; title?: string; notes?: string; footer?: string;
  due_date?: string; issued_date?: string; items: Item[];
}
interface Merchant { business_name: string; logo_url?: string; brand_color?: string; email?: string; }

function InvoiceView() {
  const params       = useParams();
  const search       = useSearchParams();
  const id           = String(params?.id || "");
  const [invoice, setInvoice]   = useState<Invoice | null>(null);
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [loading, setLoading]   = useState(true);
  const [paying, setPaying]     = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError]       = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res  = await fetch(`/api/invoices/single?id=${encodeURIComponent(id)}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Invoice not found"); setLoading(false); return; }
      setInvoice(data.invoice); setMerchant(data.merchant); setLoading(false);
    } catch { setError("Could not load invoice"); setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // When Flutterwave redirects back, confirm the charge server-side.
  useEffect(() => {
    const txId = search.get("transaction_id");
    if (search.get("verify") && txId) {
      setVerifying(true);
      fetch(`/api/payments/verify?transaction_id=${encodeURIComponent(txId)}&invoiceId=${encodeURIComponent(id)}`)
        .then(r => r.json())
        .then(() => load())
        .finally(() => setVerifying(false));
    }
  }, [search, id, load]);

  async function pay() {
    setPaying(true); setError(null);
    try {
      const res  = await fetch("/api/payments/initiate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId: id }),
      });
      const data = await res.json();
      if (!res.ok || !data.link) { setError(data.error || "Could not start payment"); setPaying(false); return; }
      window.location.href = data.link;
    } catch { setError("Network error"); setPaying(false); }
  }

  if (loading) return <Centered><Spinner /></Centered>;
  if (error && !invoice) return <Centered><p style={{ color: "rgba(226,232,240,0.6)" }}>{error}</p></Centered>;
  if (!invoice) return null;

  const cur  = invoice.currency;
  const paid = invoice.status === "paid";

  return (
    <div style={{ minHeight: "100vh", background: NAVY, padding: "clamp(16px,4vw,48px)", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>

        {/* Merchant header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
          <div>
            <p style={{ fontWeight: 800, fontSize: "1.1rem", color: "#fff" }}>{merchant?.business_name || "Invoice"}</p>
            {merchant?.email && <p style={{ fontSize: "0.78rem", color: "rgba(226,232,240,0.4)" }}>{merchant.email}</p>}
          </div>
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.7rem", color: GOLD, letterSpacing: "0.1em" }}>
            {invoice.invoice_number}
          </span>
        </div>

        {/* Status banner */}
        {paid && <Banner color="#34D399" bg="rgba(16,185,129,0.12)" text="✓ This invoice has been paid. Thank you!" />}
        {verifying && <Banner color={GOLD} bg="rgba(201,168,76,0.1)" text="Confirming your payment…" />}
        {error && invoice && <Banner color="#F87171" bg="rgba(239,68,68,0.1)" text={error} />}

        {/* Invoice card */}
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "clamp(18px,3vw,28px)" }}>
          {invoice.title && <h1 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#fff", marginBottom: 4 }}>{invoice.title}</h1>}
          <p style={{ fontSize: "0.82rem", color: "rgba(226,232,240,0.5)", marginBottom: 18 }}>
            Billed to <strong style={{ color: "rgba(226,232,240,0.8)" }}>{invoice.client_name}</strong>
            {invoice.due_date ? ` · Due ${invoice.due_date}` : ""}
          </p>

          {/* Items */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            {invoice.items?.map((it, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: "0.88rem", color: "#fff" }}>{it.description}</p>
                  <p style={{ fontSize: "0.74rem", color: "rgba(226,232,240,0.4)" }}>{it.quantity} × {fmt(it.unit_price, cur)}</p>
                </div>
                <p style={{ fontSize: "0.88rem", color: "#fff", whiteSpace: "nowrap" }}>{fmt(it.amount, cur)}</p>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div style={{ marginTop: 14, fontSize: "0.85rem" }}>
            <Row label="Subtotal" value={fmt(invoice.subtotal, cur)} />
            {Number(invoice.discount_amount) > 0 && <Row label={`Discount (${invoice.discount_pct}%)`} value={"-" + fmt(invoice.discount_amount, cur)} />}
            {Number(invoice.tax_amount) > 0 && <Row label={`Tax (${invoice.tax_pct}%)`} value={fmt(invoice.tax_amount, cur)} />}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0 0", marginTop: 8, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
              <span style={{ fontWeight: 700, color: "#fff" }}>Total</span>
              <span style={{ fontWeight: 800, color: GOLD, fontSize: "1.05rem" }}>{fmt(invoice.total, cur)}</span>
            </div>
          </div>

          {invoice.notes && <p style={{ fontSize: "0.78rem", color: "rgba(226,232,240,0.45)", marginTop: 16, whiteSpace: "pre-wrap" }}>{invoice.notes}</p>}
        </div>

        {/* Pay button */}
        {!paid && invoice.type !== "estimate" && (
          <button onClick={pay} disabled={paying || verifying}
            style={{ width: "100%", marginTop: 18, padding: "15px", borderRadius: 11, border: "none",
              background: (paying || verifying) ? "rgba(201,168,76,0.5)" : GOLD, color: NAVY, fontWeight: 800,
              fontSize: "0.95rem", cursor: (paying || verifying) ? "default" : "pointer" }}>
            {paying ? "Opening secure checkout…" : `Pay ${fmt(invoice.total, cur)}`}
          </button>
        )}

        <p style={{ textAlign: "center", fontSize: "0.68rem", color: "rgba(226,232,240,0.3)", marginTop: 16 }}>
          Secured by Flutterwave · Powered by PayDesk
        </p>
        {invoice.footer && <p style={{ textAlign: "center", fontSize: "0.72rem", color: "rgba(226,232,240,0.4)", marginTop: 8 }}>{invoice.footer}</p>}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", color: "rgba(226,232,240,0.6)" }}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
}
function Banner({ text, color, bg }: { text: string; color: string; bg: string }) {
  return <div style={{ background: bg, border: `1px solid ${color}33`, color, fontSize: "0.85rem", padding: "12px 14px", borderRadius: 10, marginBottom: 16 }}>{text}</div>;
}
function Centered({ children }: { children: React.ReactNode }) {
  return <div style={{ minHeight: "100vh", background: NAVY, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>{children}</div>;
}
function Spinner() {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ width: 30, height: 30, border: "2px solid rgba(201,168,76,0.2)", borderTop: `2px solid ${GOLD}`, borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function PublicInvoicePage() {
  return (
    <Suspense fallback={<Centered><Spinner /></Centered>}>
      <InvoiceView />
    </Suspense>
  );
}
