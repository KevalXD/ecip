"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { NAV_ITEMS, APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

function BrandMark() {
  return (
    <Link href="/" className="flex items-center gap-2.5 px-2 py-1 group">
      <span className="relative flex size-7 items-center justify-center rounded-md bg-accent-soft border border-accent-border">
        <span className="size-2 rounded-full bg-accent transition-transform group-hover:scale-125" />
      </span>
      <span className="text-[15px] font-semibold tracking-[-0.01em] text-fg">{APP_NAME}</span>
    </Link>
  );
}

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-full w-[248px] shrink-0 flex-col border-r border-border bg-ink-raised",
        className
      )}
    >
      <div className="flex h-14 items-center px-4 border-b border-border">
        <BrandMark />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname?.startsWith(item.href + "/");
            return (
              <li key={item.href} className="relative">
                <Link
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "text-fg"
                      : "text-fg-secondary hover:text-fg hover:bg-surface"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-md bg-surface border border-border-strong"
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                  <item.icon
                    className={cn("relative size-[17px] shrink-0", active ? "text-accent" : "text-fg-tertiary")}
                    strokeWidth={1.75}
                  />
                  <span className="relative">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-border p-3">
        <div className="flex items-center gap-2.5 rounded-md px-2 py-2">
          <span className="flex size-7 items-center justify-center rounded-full bg-surface-hover text-xs font-medium text-fg-secondary">
            EC
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-body-sm text-fg">Enterprise</span>
            <span className="text-caption">Workspace</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
