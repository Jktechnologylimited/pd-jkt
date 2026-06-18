"use client";
import { useEffect, useState } from "react";
import DashboardShell from "./DashboardShell";

interface User { name: string; email: string; businessName: string; plan: string; }

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser]     = useState<User | null>(null);
  const [status, setStatus] = useState<"loading" | "ok">("loading");

  useEffect(() => {
    (async () => {
      try {
        const res  = await fetch("/api/auth/session", { cache: "no-store" });
        const data = await res.json();

        if (!data.authenticated || !data.email) {
          window.location.href = "/auth";
          return;
        }

        const userRes  = await fetch("/api/me", { cache: "no-store" });
        const userData = userRes.ok ? await userRes.json() : null;

        setUser({
          name:         data.name || "",
          email:        data.email,
          businessName: userData?.business_name || data.name || "",
          plan:         userData?.plan || "starter",
        });
        setStatus("ok");
      } catch {
        window.location.href = "/auth";
      }
    })();
  }, []);

  if (status === "loading") return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#060E2A" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 32, height: 32, border: "2px solid rgba(201,168,76,0.2)", borderTop: "2px solid #C9A84C", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 12px" }} />
        <p style={{ color: "rgba(226,232,240,0.4)", fontSize: "0.85rem", fontFamily: "sans-serif" }}>Loading...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );

  return <DashboardShell user={user || undefined}>{children}</DashboardShell>;
}
