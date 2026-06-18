import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PayDesk -- JK Technology Limited",
  description: "Create professional invoices, get paid fast. Free to use -- only pay when you get paid.",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
