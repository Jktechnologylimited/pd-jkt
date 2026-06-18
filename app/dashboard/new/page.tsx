"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { calcInvoiceTotals, fmtCurrency, CURRENCIES } from "@/lib/invoice-utils";

const sans = "'Plus Jakarta Sans',sans-serif";
const mono = "'JetBrains Mono',monospace";

const IS: React.CSSProperties = { width:"100%", padding:"9px 12px", background:"rgba(255,255,255,0.06)", border:"1.5px solid rgba(255,255,255,0.1)", borderRadius:7, color:"#fff", fontSize:"0.85rem", outline:"none", fontFamily:sans };
const LS: React.CSSProperties = { display:"block", fontSize:"0.62rem", fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", color:"rgba(226,232,240,0.4)", marginBottom:5 };

interface Item { description: string; quantity: string; unit_price: string; }

export default function NewInvoicePage() {
  const router = useRouter();
  const [type,         setType]         = useState<"invoice"|"estimate">("invoice");
  const [currency,     setCurrency]     = useState("NGN");
  const [clientName,   setClientName]   = useState("");
  const [clientEmail,  setClientEmail]  = useState("");
  const [clientPhone,  setClientPhone]  = useState("");
  const [clientAddress,setClientAddress]= useState("");
  const [title,        setTitle]        = useState("");
  const [dueDate,      setDueDate]      = useState("");
  const [notes,        setNotes]        = useState("");
  const [taxPct,       setTaxPct]       = useState("0");
  const [discountPct,  setDiscountPct]  = useState("0");
  const [items, setItems] = useState<Item[]>([{ description: "", quantity: "1", unit_price: "" }]);
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");
  const [clients, setClients] = useState<Record<string,string>[]>([]);

  useEffect(() => {
    fetch("/api/clients").then(r => r.json()).then(d => setClients(d.clients || [])).catch(() => {});
    // Default due date to 7 days from now
    const d = new Date(); d.setDate(d.getDate() + 7);
    setDueDate(d.toISOString().split("T")[0]);
  }, []);

  function addItem() { setItems(prev => [...prev, { description: "", quantity: "1", unit_price: "" }]); }
  function removeItem(i: number) { setItems(prev => prev.filter((_, idx) => idx !== i)); }
  function updateItem(i: number, field: keyof Item, val: string) {
    setItems(prev => prev.map((item, idx) => idx === i ? { ...item, [field]: val } : item));
  }

  const parsedItems = items.map(it => ({ description: it.description, quantity: Number(it.quantity)||0, unit_price: Number(it.unit_price)||0 }));
  const { subtotal, discount_amount, tax_amount, total } = calcInvoiceTotals(parsedItems, Number(taxPct), Number(discountPct));

  async function handleSave(status: "draft"|"sent") {
    if (!clientName) { setError("Client name is required"); return; }
    if (items.every(it => !it.description || !it.unit_price)) { setError("Add at least one item with a description and price"); return; }
    setSaving(true); setError("");
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, currency, clientName, clientEmail, clientPhone, clientAddress, title, dueDate, notes, taxPct, discountPct, items: parsedItems }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed to create"); setSaving(false); return; }
      if (status === "sent") {
        await fetch(`/api/invoices/${data.id}/send`, { method: "POST" });
      }
      router.push(`/dashboard/${data.id}`);
    } catch { setError("Network error. Please try again."); setSaving(false); }
  }

  function fillFromClient(clientId: string) {
    const c = clients.find(cl => cl.id === clientId);
    if (c) { setClientName(c.name||""); setClientEmail(c.email||""); setClientPhone(c.phone||""); setClientAddress(c.address||""); }
  }

  return (
    <div style={{ maxWidth: 820, fontFamily: sans }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28, flexWrap:"wrap", gap:12 }}>
        <div>
          <h1 style={{ fontSize:"1.2rem", fontWeight:700, color:"#fff", marginBottom:2 }}>
            New {type === "estimate" ? "Estimate" : "Invoice"}
          </h1>
          <p style={{ fontSize:"0.78rem", color:"rgba(226,232,240,0.4)" }}>Fill in the details below</p>
        </div>
        {/* Type toggle */}
        <div style={{ display:"flex", background:"rgba(255,255,255,0.05)", borderRadius:8, padding:3 }}>
          {(["invoice","estimate"] as const).map(t => (
            <button key={t} onClick={() => setType(t)}
              style={{ padding:"7px 16px", borderRadius:6, fontSize:"0.75rem", fontWeight:600, border:"none", cursor:"pointer", fontFamily:sans, textTransform:"capitalize",
                background: type===t ? "#C9A84C" : "transparent",
                color: type===t ? "#060E2A" : "rgba(226,232,240,0.5)" }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 }}>
        {/* Client */}
        <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:10, padding:"20px" }}>
          <p style={{ fontWeight:700, color:"#fff", fontSize:"0.85rem", marginBottom:14 }}>Client Details</p>

          {clients.length > 0 && (
            <div style={{ marginBottom:14 }}>
              <label style={LS}>Select Existing Client</label>
              <select style={{ ...IS, cursor:"pointer" }} onChange={e => fillFromClient(e.target.value)} defaultValue="">
                <option value="">-- New client --</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}

          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <div>
              <label style={LS}>Client Name *</label>
              <input style={IS} value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Acme Corporation" />
            </div>
            <div>
              <label style={LS}>Email</label>
              <input style={IS} type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} placeholder="client@email.com" />
            </div>
            <div>
              <label style={LS}>Phone</label>
              <input style={IS} value={clientPhone} onChange={e => setClientPhone(e.target.value)} placeholder="+234 803 000 0000" />
            </div>
            <div>
              <label style={LS}>Address</label>
              <input style={IS} value={clientAddress} onChange={e => setClientAddress(e.target.value)} placeholder="Lagos, Nigeria" />
            </div>
          </div>
        </div>

        {/* Invoice details */}
        <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:10, padding:"20px" }}>
          <p style={{ fontWeight:700, color:"#fff", fontSize:"0.85rem", marginBottom:14 }}>Invoice Details</p>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <div>
              <label style={LS}>Title / Description (optional)</label>
              <input style={IS} value={title} onChange={e => setTitle(e.target.value)} placeholder="Website Design Project" />
            </div>
            <div>
              <label style={LS}>Currency</label>
              <select style={{ ...IS, cursor:"pointer" }} value={currency} onChange={e => setCurrency(e.target.value)}>
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label style={LS}>Due Date</label>
              <input style={IS} type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <div>
                <label style={LS}>Tax %</label>
                <input style={IS} type="number" min="0" max="100" value={taxPct} onChange={e => setTaxPct(e.target.value)} placeholder="0" />
              </div>
              <div>
                <label style={LS}>Discount %</label>
                <input style={IS} type="number" min="0" max="100" value={discountPct} onChange={e => setDiscountPct(e.target.value)} placeholder="0" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Line items */}
      <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:10, padding:"20px", marginBottom:16 }}>
        <p style={{ fontWeight:700, color:"#fff", fontSize:"0.85rem", marginBottom:14 }}>Line Items</p>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {/* Header */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 90px 110px 100px 32px", gap:8 }}>
            {["Description","Qty","Unit Price","Amount",""].map(h => (
              <p key={h} style={{ fontFamily:mono, fontSize:"0.58rem", color:"rgba(226,232,240,0.3)", textTransform:"uppercase", letterSpacing:"0.08em" }}>{h}</p>
            ))}
          </div>

          {items.map((item, i) => {
            const amount = (Number(item.quantity)||0) * (Number(item.unit_price)||0);
            return (
              <div key={i} style={{ display:"grid", gridTemplateColumns:"1fr 90px 110px 100px 32px", gap:8, alignItems:"center" }}>
                <input style={IS} value={item.description} onChange={e => updateItem(i,"description",e.target.value)} placeholder="Design services" />
                <input style={{ ...IS, textAlign:"center" }} type="number" min="0.01" value={item.quantity} onChange={e => updateItem(i,"quantity",e.target.value)} />
                <input style={IS} type="number" min="0" value={item.unit_price} onChange={e => updateItem(i,"unit_price",e.target.value)} placeholder="0.00" />
                <p style={{ fontFamily:mono, fontSize:"0.8rem", color:"#fff", fontWeight:600, textAlign:"right" }}>
                  {fmtCurrency(amount, currency)}
                </p>
                {items.length > 1 ? (
                  <button onClick={() => removeItem(i)} style={{ background:"none", border:"none", cursor:"pointer", color:"rgba(239,68,68,0.5)", fontSize:"1rem", padding:0, lineHeight:1 }}>x</button>
                ) : <div />}
              </div>
            );
          })}
        </div>

        <button onClick={addItem}
          style={{ marginTop:12, padding:"8px 16px", background:"rgba(255,255,255,0.05)", border:"1px dashed rgba(255,255,255,0.15)", borderRadius:7, color:"rgba(226,232,240,0.5)", fontSize:"0.78rem", cursor:"pointer", fontFamily:sans }}>
          + Add Item
        </button>

        {/* Totals */}
        <div style={{ marginTop:20, paddingTop:16, borderTop:"1px solid rgba(255,255,255,0.06)", display:"flex", justifyContent:"flex-end" }}>
          <div style={{ minWidth:240, display:"flex", flexDirection:"column", gap:6 }}>
            {[
              { label:"Subtotal",  value:fmtCurrency(subtotal, currency) },
              ...(Number(discountPct)>0 ? [{ label:`Discount (${discountPct}%)`, value:`-${fmtCurrency(discount_amount, currency)}` }] : []),
              ...(Number(taxPct)>0 ? [{ label:`Tax (${taxPct}%)`, value:fmtCurrency(tax_amount, currency) }] : []),
            ].map(row => (
              <div key={row.label} style={{ display:"flex", justifyContent:"space-between", fontSize:"0.78rem" }}>
                <span style={{ color:"rgba(226,232,240,0.4)" }}>{row.label}</span>
                <span style={{ color:"rgba(226,232,240,0.7)", fontFamily:mono }}>{row.value}</span>
              </div>
            ))}
            <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 0 0", borderTop:"1px solid rgba(255,255,255,0.1)" }}>
              <span style={{ fontWeight:700, color:"#fff" }}>Total</span>
              <span style={{ fontWeight:700, color:"#C9A84C", fontFamily:mono, fontSize:"1rem" }}>{fmtCurrency(total, currency)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div style={{ marginBottom:20 }}>
        <label style={LS}>Notes / Payment Terms (optional)</label>
        <textarea style={{ ...IS, minHeight:72, resize:"vertical" }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Payment due within 7 days. Bank transfer or card accepted." />
      </div>

      {error && (
        <div style={{ padding:"12px 16px", borderRadius:8, marginBottom:16, background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", color:"#F87171", fontSize:"0.82rem" }}>
          {error}
        </div>
      )}

      {/* Actions */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
        <button onClick={() => handleSave("draft")} disabled={saving}
          className="btn-ghost" style={{ flex:1, minWidth:140, justifyContent:"center" }}>
          Save as Draft
        </button>
        <button onClick={() => handleSave("sent")} disabled={saving}
          className="btn-gold" style={{ flex:2, minWidth:200, justifyContent:"center" }}>
          {saving ? "Creating..." : type === "estimate" ? "Send Estimate" : "Send Invoice"}
        </button>
      </div>
    </div>
  );
}
