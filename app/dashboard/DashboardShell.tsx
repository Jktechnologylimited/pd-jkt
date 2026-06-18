"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

const NAV = [
  { section: "Invoices" },
  { href: "/dashboard",            label: "Overview",         icon: "OV" },
  { href: "/dashboard/new",        label: "New Invoice",      icon: "+" },
  { href: "/dashboard/estimates",  label: "Estimates",        icon: "ES" },
  { href: "/dashboard/recurring",  label: "Recurring",        icon: "RC" },
  { section: "Business" },
  { href: "/dashboard/clients",    label: "Clients",          icon: "CL" },
  { href: "/dashboard/payouts",    label: "Earnings",         icon: "EA" },
  { href: "/dashboard/settings",   label: "Settings",         icon: "ST" },
];

interface User { name: string; email: string; businessName: string; plan: string; }

export default function DashboardShell({ children, user }: { children: React.ReactNode; user?: User }) {
  const pathname = usePathname();
  const router   = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleSignOut() {
    try { await fetch("/api/auth/signout", { method: "POST" }); } catch {}
    window.location.href = "/auth";
  }

  const initials = user?.name
    ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "JK";

  const SIDEBAR_W = 220;

  const SidebarContent = () => (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Logo */}
      <div style={{ padding: "18px 16px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", gap: 10 }}>
        <Image src="/logo.png" alt="JKTL" width={32} height={32} style={{ objectFit: "contain", flexShrink: 0 }} />
        <div>
          <p style={{ fontWeight: 800, fontSize: "0.82rem", color: "#fff", lineHeight: 1 }}>PayDesk</p>
          <p style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.5rem", color: "#C9A84C", letterSpacing: "0.1em", marginTop: 2 }}>
            {user?.plan?.toUpperCase() || "STARTER"}
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: "auto", padding: "10px 8px" }}>
        {NAV.map((item, i) => {
          if ("section" in item) return (
            <p key={i} style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.55rem", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(226,232,240,0.2)", padding: "12px 10px 6px" }}>
              {item.section}
            </p>
          );
          const active = pathname === item.href;
          const isNew  = item.icon === "+";
          return (
            <Link key={item.href} href={item.href!} onClick={() => setMenuOpen(false)}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 7, marginBottom: 2, textDecoration: "none", transition: "all 0.15s",
                background: isNew ? "rgba(201,168,76,0.1)" : active ? "rgba(255,255,255,0.06)" : "transparent",
                color: isNew ? "#C9A84C" : active ? "#fff" : "rgba(226,232,240,0.5)",
                borderLeft: active && !isNew ? "2px solid #C9A84C" : "2px solid transparent",
                fontWeight: isNew ? 700 : 500, fontSize: "0.82rem" }}>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: isNew ? "1rem" : "0.58rem", fontWeight: 700, width: 20, textAlign: "center", color: "inherit" }}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div style={{ padding: "12px 8px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 7, marginBottom: 6 }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(201,168,76,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.65rem", color: "#C9A84C", flexShrink: 0 }}>
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: "0.78rem", fontWeight: 600, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {user?.businessName || user?.name || "My Business"}
            </p>
            <p style={{ fontSize: "0.62rem", color: "rgba(226,232,240,0.35)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {user?.email}
            </p>
          </div>
        </div>
        <button onClick={handleSignOut}
          style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", padding: "7px 10px", borderRadius: 6, background: "none", border: "none", cursor: "pointer", color: "rgba(239,68,68,0.6)", fontSize: "0.75rem", fontWeight: 600, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#080F25", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>

      {/* Desktop sidebar */}
      <aside id="invoice-sidebar" style={{ width: SIDEBAR_W, flexShrink: 0, background: "#060E2A", borderRight: "1px solid rgba(255,255,255,0.07)", position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 50, display: "none" }}>
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {menuOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 60 }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)" }} onClick={() => setMenuOpen(false)} />
          <aside style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: SIDEBAR_W, background: "#060E2A", borderRight: "1px solid rgba(255,255,255,0.07)", zIndex: 70 }}>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div style={{ flex: 1, minWidth: 0 }} className="md:ml-55">

        {/* Mobile topbar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", height: 56, background: "#060E2A", borderBottom: "1px solid rgba(255,255,255,0.07)", position: "sticky", top: 0, zIndex: 30 }}
          className="md:hidden">
          <button onClick={() => setMenuOpen(true)} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(226,232,240,0.6)", padding: 4 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "#fff" }}>PayDesk</span>
          <Link href="/dashboard/new" style={{ background: "#C9A84C", color: "#060E2A", fontWeight: 700, fontSize: "0.72rem", padding: "7px 14px", borderRadius: 7, textDecoration: "none" }}>+ New</Link>
        </div>

        <main style={{ padding: "clamp(20px,3vw,32px)" }}>
          {children}
        </main>
      </div>

      <style>{`
        @media (min-width: 768px) {
          #invoice-sidebar { display: block !important; }
          .md\\:ml-55 { margin-left: ${SIDEBAR_W}px !important; }
          .md\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}
