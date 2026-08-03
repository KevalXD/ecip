import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

// Self-hosted via the `geist` package (no build-time network fetch —
// more resilient than next/font/google for CI/sandboxed environments).
// The editorial accent face (.text-editorial) uses a system serif stack
// defined in globals.css, for the same reason.

export const metadata: Metadata = {
  title: "ECIP — Enterprise Context Intelligence Platform",
  description:
    "Reconstructs the complete working context of any enterprise task, instantly.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full`}
    >
      <body className="h-full bg-ink text-fg antialiased">{children}</body>
    </html>
  );
}
