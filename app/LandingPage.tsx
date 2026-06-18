"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";



function LandingContent() {
  const params = useSearchParams();
  const showSignIn = params.get("signin") === "1";
  return (
    <div style={{ minHeight: "100vh", background: "#060E2A", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* Background grid */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", opacity: 0.03,
        backgroundImage: "linear-gradient(rgba(201,168,76,1) 1px,transparent 1px),linear-gradient(90deg,rgba(201,168,76,1) 1px,transparent 1px)",
        backgroundSize: "64px 64px" }} />

      {/* Nav */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 clamp(16px,5vw,48px)", background: "#060E2A", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Image src="/logo.png" alt="JKTL" width={36} height={36} style={{ objectFit: "contain" }} />
          <div>
            <p style={{ fontWeight: 800, fontSize: "0.9rem", color: "#fff", lineHeight: 1 }}>PayDesk</p>
            <p style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.5rem", color: "#C9A84C", letterSpacing: "0.12em" }}>BY JKTL</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <a href={"/auth"}
            style={{ color: "rgba(226,232,240,0.55)", fontSize: "0.82rem", fontWeight: 600, textDecoration: "none" }}>
            Sign In
          </a>
          <a href={"/auth"}
            className="btn-gold" style={{ padding: "9px 20px" }}>
            Get Started Free
          </a>
        </div>
      </nav>

      {/* Sign-in nudge banner */}
      {showSignIn && (
        <div style={{ background: "rgba(201,168,76,0.08)", borderBottom: "1px solid rgba(201,168,76,0.2)", padding: "14px clamp(20px,5vw,48px)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginTop: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C9A84C" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <p style={{ fontSize: "0.85rem", color: "rgba(226,232,240,0.7)" }}>
              Sign in to access your dashboard and create invoices.
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <a href={"/auth"}
              style={{ padding: "8px 18px", borderRadius: 7, background: "#C9A84C", color: "#060E2A", fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em", textDecoration: "none" }}>
              Sign In
            </a>
            <a href={"/auth"}
              style={{ padding: "8px 18px", borderRadius: 7, background: "rgba(255,255,255,0.06)", color: "rgba(226,232,240,0.7)", fontWeight: 600, fontSize: "0.75rem", border: "1px solid rgba(255,255,255,0.1)", textDecoration: "none" }}>
              Create Free Account
            </a>
          </div>
        </div>
      )}

      {/* Hero */}
      <section style={{ paddingTop: showSignIn ? "clamp(40px,8vw,60px)" : "clamp(120px,18vw,160px)", paddingBottom: "clamp(60px,10vw,100px)", padding: "clamp(120px,18vw,160px) clamp(20px,5vw,48px) clamp(60px,10vw,100px)", textAlign: "center", maxWidth: 800, margin: "0 auto", position: "relative" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 20, background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.2)", marginBottom: 24 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34D399" }} />
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.62rem", color: "#C9A84C", letterSpacing: "0.12em" }}>FREE TO USE -- ONLY PAY WHEN YOU GET PAID</span>
        </div>

        <h1 style={{ fontSize: "clamp(2rem,6vw,3.5rem)", fontWeight: 800, color: "#fff", lineHeight: 1.1, marginBottom: 20 }}>
          Get paid faster.<br />
          <span style={{ color: "#C9A84C" }}>Professional invoices</span><br />
          in seconds.
        </h1>
        <p style={{ fontSize: "clamp(0.95rem,2vw,1.1rem)", color: "rgba(226,232,240,0.5)", maxWidth: 520, margin: "0 auto 36px", lineHeight: 1.7 }}>
          Create beautiful invoices, send via WhatsApp or email, collect payments via Flutterwave.
          Free to create. We only take 0.5% when you get paid.
        </p>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <a href={"/auth"}
            className="btn-gold" style={{ padding: "14px 32px", fontSize: "0.85rem" }}>
            Create Your First Invoice Free
          </a>
          <a href="#how-it-works" className="btn-ghost" style={{ padding: "14px 28px", fontSize: "0.85rem" }}>
            How it works
          </a>
        </div>

        <p style={{ marginTop: 20, fontSize: "0.75rem", color: "rgba(226,232,240,0.25)" }}>
          No credit card. No monthly fee. Just 0.5% per payment received.
        </p>
      </section>

      {/* Features */}
      <section id="how-it-works" style={{ padding: "clamp(60px,10vw,80px) clamp(20px,5vw,48px)", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <p style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.62rem", color: "#C9A84C", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 12 }}>Features</p>
          <h2 style={{ fontSize: "clamp(1.5rem,4vw,2.2rem)", fontWeight: 700, color: "#fff" }}>
            Everything you need to get paid
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 16 }}>
          {[
            { icon: "IV", title: "Professional Invoices", desc: "Branded with your logo, colours, and business details. Looks professional every time." },
            { icon: "ES", title: "Estimates & Quotes", desc: "Send a quote, client approves, convert to invoice in one click. No re-entering data." },
            { icon: "RC", title: "Recurring Invoices", desc: "Set up monthly invoices once. Auto-sends on schedule, auto-reminds on late payment." },
            { icon: "WA", title: "WhatsApp Delivery", desc: "Send invoices directly to your client's WhatsApp. Higher open rates than email." },
            { icon: "PY", title: "Flutterwave Payments", desc: "Clients pay with card or bank transfer. Money lands in your account automatically." },
            { icon: "MU", title: "Multi-Currency", desc: "Invoice in NGN, USD, GBP, GHS, KES and more. Perfect for remote workers." },
            { icon: "RM", title: "Payment Reminders", desc: "Automatic reminders before and after due date. Chase payments without the awkwardness." },
            { icon: "AN", title: "Analytics", desc: "See total earned, outstanding, overdue. Know exactly where your money is at all times." },
          ].map(f => (
            <div key={f.icon} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "20px" }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.62rem", fontWeight: 700, color: "#C9A84C" }}>{f.icon}</span>
              </div>
              <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "#fff", marginBottom: 6 }}>{f.title}</p>
              <p style={{ fontSize: "0.78rem", color: "rgba(226,232,240,0.45)", lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section style={{ padding: "clamp(60px,10vw,80px) clamp(20px,5vw,48px)", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <p style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.62rem", color: "#C9A84C", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 12 }}>Pricing</p>
          <h2 style={{ fontSize: "clamp(1.5rem,4vw,2.2rem)", fontWeight: 700, color: "#fff", marginBottom: 12 }}>Simple, honest pricing</h2>
          <p style={{ fontSize: "0.9rem", color: "rgba(226,232,240,0.45)" }}>Start free. Upgrade when you need more.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 16 }}>
          {[
            {
              name: "Starter", price: "Free", sub: "0.5% per payment received",
              features: ["Unlimited invoices", "Unlimited clients", "Flutterwave payments", "WhatsApp + email delivery", "Payment reminders", "Multi-currency"],
              cta: "Start Free", ctaHref: "/auth",
              highlight: false,
            },
            {
              name: "Business", price: "N5,000", sub: "/month + 0.5% per payment",
              features: ["Everything in Starter", "Custom branding (logo, colours)", "Recurring invoices", "Estimates & quotes", "Team members (coming soon)", "Priority support"],
              cta: "Start Business", ctaHref: "/auth",
              highlight: true,
            },
            {
              name: "Pro", price: "N15,000", sub: "/month + 0.5% per payment",
              features: ["Everything in Business", "Multiple businesses", "API access", "Advanced reporting", "Custom invoice domain", "Dedicated support"],
              cta: "Start Pro", ctaHref: "/auth",
              highlight: false,
            },
          ].map(plan => (
            <div key={plan.name} style={{ background: plan.highlight ? "rgba(201,168,76,0.05)" : "rgba(255,255,255,0.03)", border: plan.highlight ? "1px solid rgba(201,168,76,0.3)" : "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "28px 24px", position: "relative" }}>
              {plan.highlight && (
                <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "#C9A84C", color: "#060E2A", fontWeight: 700, fontSize: "0.62rem", letterSpacing: "0.1em", padding: "4px 14px", borderRadius: 20 }}>
                  MOST POPULAR
                </div>
              )}
              <p style={{ fontWeight: 700, fontSize: "1rem", color: "#fff", marginBottom: 4 }}>{plan.name}</p>
              <p style={{ fontSize: "1.8rem", fontWeight: 800, color: plan.highlight ? "#C9A84C" : "#fff", lineHeight: 1, marginBottom: 4 }}>{plan.price}</p>
              <p style={{ fontSize: "0.75rem", color: "rgba(226,232,240,0.4)", marginBottom: 20 }}>{plan.sub}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
                {plan.features.map(f => (
                  <div key={f} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34D399" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    <span style={{ fontSize: "0.78rem", color: "rgba(226,232,240,0.65)" }}>{f}</span>
                  </div>
                ))}
              </div>
              <a href={plan.ctaHref} className={plan.highlight ? "btn-gold" : "btn-ghost"} style={{ width: "100%", justifyContent: "center" }}>
                {plan.cta}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "clamp(60px,10vw,80px) clamp(20px,5vw,48px)", textAlign: "center", maxWidth: 600, margin: "0 auto" }}>
        <h2 style={{ fontSize: "clamp(1.4rem,4vw,2rem)", fontWeight: 700, color: "#fff", marginBottom: 12 }}>
          Start invoicing today
        </h2>
        <p style={{ fontSize: "0.9rem", color: "rgba(226,232,240,0.45)", marginBottom: 28, lineHeight: 1.7 }}>
          Free to create. 0.5% when you get paid. No monthly fees on Starter.
          Your JKTL account works here too.
        </p>
        <a href={"/auth"}
          className="btn-gold" style={{ padding: "14px 36px", fontSize: "0.85rem" }}>
          Create Your First Invoice Free
        </a>
      </section>

      {/* Footer */}
      <footer style={{ padding: "24px clamp(20px,5vw,48px)", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <p style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.65rem", color: "rgba(226,232,240,0.25)" }}>
          PayDesk by JK Technology Limited -- CAC RC-8754824
        </p>
        <a href="https://jktl.com.ng" style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.65rem", color: "rgba(226,232,240,0.25)", textDecoration: "none" }}>
          jktl.com.ng
        </a>
      </footer>
    </div>
  );
}

export default function LandingPage() {
  return <Suspense><LandingContent /></Suspense>;
}
