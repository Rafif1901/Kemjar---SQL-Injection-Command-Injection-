import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kemjar Finpro Lab",
  description: "Intentionally vulnerable lab target (educational)",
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
