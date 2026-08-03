"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { label: "How it works", href: "#transformation" },
  { label: "Capabilities", href: "#capabilities" },
];

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-hairline bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-6 px-6 lg:px-10">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-6 items-center justify-center rounded-[6px] bg-accent-soft border border-accent-border">
            <span className="size-[7px] rounded-full bg-accent" />
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-fg">ECIP</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 ml-2">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-body-sm text-fg-secondary hover:text-fg transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="secondary" size="sm" className="gap-1.5">
              Open Workspace
              <ArrowUpRight className="size-3.5" strokeWidth={2} />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
