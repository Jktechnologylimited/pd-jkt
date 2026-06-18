"use client";
export default function Page() {
  const name = "estimates".charAt(0).toUpperCase() + "estimates".slice(1);
  return (
    <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", maxWidth:900 }}>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:"1.2rem", fontWeight:700, color:"#fff", marginBottom:2 }}>{name}</h1>
        <p style={{ fontSize:"0.82rem", color:"rgba(226,232,240,0.4)" }}>Coming soon</p>
      </div>
      <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:10, padding:"48px 32px", textAlign:"center" }}>
        <p style={{ color:"rgba(226,232,240,0.3)" }}>This section is being built.</p>
      </div>
    </div>
  );
}
