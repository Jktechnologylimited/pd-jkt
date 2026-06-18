"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

const GOLD = "#C9A84C";
const NAVY = "#060E2A";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode]         = useState<"signin" | "signup">("signin");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [business, setBusiness] = useState("");
  const [owner, setOwner]       = useState("");
  const [error, setError]       = useState<string | null>(null);
  const [busy, setBusy]         = useState(false);

  const isSignup = mode === "signup";

  async function submit() {
    setError(null);
    if (!email.trim() || !password) { setError("Email and password are required"); return; }
    if (isSignup && !business.trim()) { setError("Business name is required"); return; }
    if (isSignup && password.length < 8) { setError("Password must be at least 8 characters"); return; }

    setBusy(true);
    try {
      const endpoint = isSignup ? "/api/auth/signup" : "/api/auth/signin";
      const payload  = isSignup
        ? { email, password, businessName: business, ownerName: owner || business }
        : { email, password };

      const res  = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) { setError(data.error || "Something went wrong"); setBusy(false); return; }
      router.push("/dashboard");
    } catch {
      setError("Network error. Please try again.");
      setBusy(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "12px 14px", borderRadius: 9, marginBottom: 12,
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
    color: "#fff", fontSize: "0.9rem", fontFamily: "'Plus Jakarta Sans',sans-serif", outline: "none",
  };
  const labelStyle: React.CSSProperties = {
    fontSize: "0.72rem", fontWeight: 600, color: "rgba(226,232,240,0.55)",
    marginBottom: 6, display: "block", letterSpacing: "0.02em",
  };

  return (
    <div style={{ minHeight: "100vh", background: NAVY, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", opacity: 0.03,
        backgroundImage: "linear-gradient(rgba(201,168,76,1) 1px,transparent 1px),linear-gradient(90deg,rgba(201,168,76,1) 1px,transparent 1px)",
        backgroundSize: "64px 64px" }} />

      <div style={{ width: "100%", maxWidth: 400, position: "relative", zIndex: 1 }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 28 }}>
          <Image src="/logo.png" alt="PayDesk" width={38} height={38} style={{ objectFit: "contain" }} />
          <div>
            <p style={{ fontWeight: 800, fontSize: "1.05rem", color: "#fff", lineHeight: 1 }}>PayDesk</p>
            <p style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.52rem", color: GOLD, letterSpacing: "0.12em", marginTop: 3 }}>BY JKTL</p>
          </div>
        </div>

        <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "28px 24px" }}>
          <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#fff", marginBottom: 4 }}>
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p style={{ fontSize: "0.82rem", color: "rgba(226,232,240,0.45)", marginBottom: 22 }}>
            {isSignup ? "Start sending invoices and getting paid." : "Sign in to your PayDesk dashboard."}
          </p>

          {error && (
            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#FCA5A5", fontSize: "0.8rem", padding: "10px 12px", borderRadius: 8, marginBottom: 14 }}>
              {error}
            </div>
          )}

          {isSignup && (
            <>
              <label style={labelStyle}>Business name</label>
              <input style={inputStyle} value={business} onChange={e => setBusiness(e.target.value)} placeholder="Acme Studios" />
              <label style={labelStyle}>Your name <span style={{ opacity: 0.5 }}>(optional)</span></label>
              <input style={inputStyle} value={owner} onChange={e => setOwner(e.target.value)} placeholder="Ada Obi" />
            </>
          )}

          <label style={labelStyle}>Email</label>
          <input style={inputStyle} type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="you@business.com" autoComplete="email" />

          <label style={labelStyle}>Password</label>
          <input style={{ ...inputStyle, marginBottom: 18 }} type="password" value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") submit(); }}
            placeholder={isSignup ? "At least 8 characters" : "••••••••"}
            autoComplete={isSignup ? "new-password" : "current-password"} />

          <button onClick={submit} disabled={busy}
            style={{ width: "100%", padding: "13px", borderRadius: 9, border: "none",
              background: busy ? "rgba(201,168,76,0.5)" : GOLD, color: NAVY, fontWeight: 800,
              fontSize: "0.88rem", cursor: busy ? "default" : "pointer", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
            {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
          </button>

          <p style={{ textAlign: "center", fontSize: "0.8rem", color: "rgba(226,232,240,0.45)", marginTop: 18 }}>
            {isSignup ? "Already have an account?" : "New to PayDesk?"}{" "}
            <button onClick={() => { setMode(isSignup ? "signin" : "signup"); setError(null); }}
              style={{ background: "none", border: "none", color: GOLD, fontWeight: 700, cursor: "pointer", fontSize: "0.8rem", padding: 0 }}>
              {isSignup ? "Sign in" : "Create one free"}
            </button>
          </p>
        </div>

        <p style={{ textAlign: "center", fontSize: "0.68rem", color: "rgba(226,232,240,0.25)", marginTop: 18 }}>
          Free to use — you only pay when you get paid.
        </p>
      </div>
    </div>
  );
}
