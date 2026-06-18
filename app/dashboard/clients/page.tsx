"use client";
import { useEffect, useState } from "react";

const sans = "'Plus Jakarta Sans',sans-serif";
const GOLD = "#C9A84C";

const IS: React.CSSProperties = { width: "100%", padding: "9px 12px", background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.1)", borderRadius: 7, color: "#fff", fontSize: "0.85rem", outline: "none", fontFamily: sans };
const LS: React.CSSProperties = { display: "block", fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(226,232,240,0.4)", marginBottom: 5 };

interface Client { id: string; name: string; email?: string; phone?: string; company?: string; address?: string; city?: string; country?: string; notes?: string; }

const EMPTY = { name: "", email: "", phone: "", company: "", address: "", city: "", country: "Nigeria", notes: "" };

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding]   = useState(false);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [form, setForm]       = useState({ ...EMPTY });

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  async function load() {
    try {
      const res = await fetch("/api/clients", { cache: "no-store" });
      const data = await res.json();
      setClients(data.clients || []);
    } catch {} finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!form.name.trim()) { setError("Client name is required"); return; }
    setSaving(true); setError(null);
    try {
      const res = await fetch("/api/clients", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Could not save client"); setSaving(false); return; }
      setForm({ ...EMPTY }); setAdding(false); await load();
    } catch { setError("Network error"); }
    setSaving(false);
  }

  return (
    <div style={{ maxWidth: 760, fontFamily: sans }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <h1 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#fff" }}>Clients</h1>
        {!adding && (
          <button onClick={() => { setAdding(true); setError(null); }}
            style={{ padding: "9px 18px", borderRadius: 8, border: "none", background: GOLD, color: "#060E2A", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer", fontFamily: sans }}>
            + Add client
          </button>
        )}
      </div>
      <p style={{ fontSize: "0.85rem", color: "rgba(226,232,240,0.45)", marginBottom: 20 }}>People and businesses you invoice. Saved clients autofill on new invoices.</p>

      {error && <div style={{ marginBottom: 14, padding: "10px 13px", borderRadius: 8, fontSize: "0.82rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171" }}>{error}</div>}

      {/* Add form */}
      {adding && (
        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 20, marginBottom: 20, display: "grid", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14 }}>
            <div><label style={LS}>Name *</label><input style={IS} value={form.name} onChange={e => set("name", e.target.value)} /></div>
            <div><label style={LS}>Company</label><input style={IS} value={form.company} onChange={e => set("company", e.target.value)} /></div>
            <div><label style={LS}>Email</label><input style={IS} value={form.email} onChange={e => set("email", e.target.value)} /></div>
            <div><label style={LS}>Phone</label><input style={IS} value={form.phone} onChange={e => set("phone", e.target.value)} /></div>
          </div>
          <div><label style={LS}>Address</label><input style={IS} value={form.address} onChange={e => set("address", e.target.value)} /></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14 }}>
            <div><label style={LS}>City</label><input style={IS} value={form.city} onChange={e => set("city", e.target.value)} /></div>
            <div><label style={LS}>Country</label><input style={IS} value={form.country} onChange={e => set("country", e.target.value)} /></div>
          </div>
          <div><label style={LS}>Notes</label><input style={IS} value={form.notes} onChange={e => set("notes", e.target.value)} /></div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={save} disabled={saving} style={{ padding: "10px 22px", borderRadius: 8, border: "none", background: saving ? "rgba(201,168,76,0.5)" : GOLD, color: "#060E2A", fontWeight: 800, fontSize: "0.82rem", cursor: saving ? "default" : "pointer", fontFamily: sans }}>{saving ? "Saving…" : "Save client"}</button>
            <button onClick={() => { setAdding(false); setForm({ ...EMPTY }); setError(null); }} style={{ padding: "10px 22px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "rgba(226,232,240,0.7)", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer", fontFamily: sans }}>Cancel</button>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <p style={{ color: "rgba(226,232,240,0.4)" }}>Loading clients…</p>
      ) : clients.length === 0 && !adding ? (
        <div style={{ textAlign: "center", padding: "48px 20px", background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.1)", borderRadius: 14 }}>
          <p style={{ color: "rgba(226,232,240,0.5)", marginBottom: 14 }}>No clients yet.</p>
          <button onClick={() => setAdding(true)} style={{ padding: "10px 22px", borderRadius: 8, border: "none", background: GOLD, color: "#060E2A", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer", fontFamily: sans }}>+ Add your first client</button>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {clients.map(c => (
            <div key={c.id} style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 11, padding: "14px 16px", display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: "0.92rem", fontWeight: 700, color: "#fff" }}>{c.name}{c.company ? <span style={{ color: "rgba(226,232,240,0.4)", fontWeight: 500 }}> · {c.company}</span> : null}</p>
                <p style={{ fontSize: "0.76rem", color: "rgba(226,232,240,0.45)" }}>
                  {[c.email, c.phone, [c.city, c.country].filter(Boolean).join(", ")].filter(Boolean).join("  ·  ")}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
