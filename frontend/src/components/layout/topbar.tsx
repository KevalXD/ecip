"use client";

import { usePathname } from "next/navigation";
import { Search, Menu } from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants";
import { Button } from "@/components/ui/button";

function currentPageLabel(pathname: string) {
  if (pathname === "/") return "Overview";
  const match = NAV_ITEMS.find((item) => pathname.startsWith(item.href));
  return match?.label ?? "ECIP";
}

export function Topbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-ink/90 backdrop-blur-md px-4 lg:px-6">
      <button
        onClick={onMenuClick}
        className="lg:hidden flex size-8 items-center justify-center rounded-md text-fg-secondary hover:bg-surface hover:text-fg"
        aria-label="Open navigation"
      >
        <Menu className="size-[18px]" strokeWidth={1.75} />
      </button>

      <h1 className="text-body font-medium text-fg">{currentPageLabel(pathname ?? "/")}</h1>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          className="hidden sm:flex gap-2 text-fg-tertiary font-normal w-[200px] justify-start"
        >
          <Search className="size-3.5" strokeWidth={2} />
          <span className="text-body-sm">Search context…</span>
          <kbd className="ml-auto text-[11px] text-fg-tertiary font-mono">⌘K</kbd>
        </Button>
        <Button variant="ghost" size="icon" className="sm:hidden" aria-label="Search">
          <Search className="size-[17px]" strokeWidth={1.75} />
        </Button>
      </div>
    </header>
  );
}
