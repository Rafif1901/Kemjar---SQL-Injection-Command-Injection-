import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kemjar Finpro",
  description: "Secured full-stack web application (SQLi & Command Injection hardened)",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
