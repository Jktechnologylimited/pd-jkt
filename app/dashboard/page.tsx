"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { fmtCurrency, STATUS_COLORS } from "@/lib/invoice-utils";

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

interface Stats {
  total_invoices: number; paid_invoices: number; sent_invoices: number;
  overdue_invoices: number; draft_invoices: number;
  total_earned: number; total_outstanding: number;
}

export default function DashboardPage() {
  const [stats,    setStats]    = useState<Stats | null>(null);
  const [invoices, setInvoices] = useState<Record<string,unknown>[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/invoices/stats").then(r => r.json()),
      fetch("/api/invoices?limit=8").then(r => r.json()),
    ]).then(([s, inv]) => {
      setStats(s);
      setInvoices(inv.invoices || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50vh" }}>
      <div style={{ width: 28, height: 28, border: "2px solid rgba(201,168,76,0.2)", borderTop: "2px solid #C9A84C", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const sans = "'Plus Jakarta Sans',sans-serif";
  const mono = "'JetBrains Mono',monospace";

  return (
    <div style={{ maxWidth: 1000, fontFamily: sans }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: "1.3rem", fontWeight: 700, color: "#fff", marginBottom: 2 }}>Overview</h1>
          <p style={{ fontSize: "0.82rem", color: "rgba(226,232,240,0.4)" }}>Your invoicing summary</p>
        </div>
        <Link href="/dashboard/new" className="btn-gold">+ New Invoice</Link>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 12, marginBottom: 28 }}>
        {[
          { label: "Total Earned",    value: fmtCurrency(Number(stats?.total_earned||0)),      color: "#34D399", border: "#34D399" },
          { label: "Outstanding",     value: fmtCurrency(Number(stats?.total_outstanding||0)), color: "#F59E0B", border: "#F59E0B" },
          { label: "Paid Invoices",   value: stats?.paid_invoices||0,                          color: "#34D399", border: "rgba(255,255,255,0.07)" },
          { label: "Sent / Awaiting", value: stats?.sent_invoices||0,                          color: "#60A5FA", border: "rgba(255,255,255,0.07)" },
          { label: "Overdue",         value: stats?.overdue_invoices||0,                       color: "#F87171", border: "#F87171" },
          { label: "Drafts",          value: stats?.draft_invoices||0,                         color: "rgba(226,232,240,0.4)", border: "rgba(255,255,255,0.07)" },
        ].map(s => (
          <div key={s.label} style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${s.border}`, borderRadius: 10, padding: "16px" }}>
            <p style={{ fontWeight: 700, fontSize: "1.25rem", color: s.color, lineHeight: 1, marginBottom: 4 }}>{s.value}</p>
            <p style={{ fontSize: "0.72rem", color: "rgba(226,232,240,0.4)", fontWeight: 600 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Recent invoices */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <p style={{ fontWeight: 700, color: "#fff", fontSize: "0.9rem" }}>Recent Invoices</p>
          <Link href="/dashboard?all=1" style={{ fontSize: "0.72rem", color: "#C9A84C", textDecoration: "none" }}>View all</Link>
        </div>

        {invoices.length === 0 ? (
          <div style={{ padding: "48px 32px", textAlign: "center" }}>
            <p style={{ color: "rgba(226,232,240,0.3)", fontSize: "0.9rem", marginBottom: 16 }}>No invoices yet</p>
            <Link href="/dashboard/new" className="btn-gold" style={{ width: "auto", padding: "10px 24px" }}>
              Create your first invoice
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
              <thead>
                <tr style={{ background: "rgba(0,0,0,0.15)" }}>
                  {["Invoice", "Client", "Amount", "Due Date", "Status", ""].map(h => (
                    <th key={h} style={{ padding: "9px 16px", textAlign: "left", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(226,232,240,0.3)", whiteSpace: "nowrap" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv: Record<string,unknown>) => {
                  const sc = STATUS_COLORS[inv.status as string] || STATUS_COLORS.draft;
                  return (
                    <tr key={inv.id as string} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ fontFamily: mono, fontSize: "0.75rem", color: "#C9A84C" }}>{inv.invoice_number as string}</span>
                      </td>
                      <td style={{ padding: "12px 16px", color: "#fff", fontWeight: 600 }}>{inv.client_name as string}</td>
                      <td style={{ padding: "12px 16px", color: "#fff", fontWeight: 700, fontFamily: mono, fontSize: "0.8rem" }}>
                        {fmtCurrency(Number(inv.total), inv.currency as string)}
                      </td>
                      <td style={{ padding: "12px 16px", color: "rgba(226,232,240,0.5)", fontSize: "0.75rem" }}>
                        {inv.due_date ? fmtDate(inv.due_date as string) : "--"}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ ...sc, padding: "3px 10px", borderRadius: 4, fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: mono }}>
                          {inv.status as string}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <Link href={`/dashboard/${inv.id}`} style={{ fontSize: "0.72rem", color: "#C9A84C", textDecoration: "none" }}>
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
