import Link from "next/link";

export function MarketingFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-6 py-8 lg:px-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex size-5 items-center justify-center rounded-[5px] bg-accent-soft border border-accent-border">
            <span className="size-[6px] rounded-full bg-accent" />
          </span>
          <span className="text-body-sm text-fg-secondary">
            ECIP — Enterprise Context Intelligence Platform
          </span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/dashboard" className="text-body-sm text-fg-tertiary hover:text-fg-secondary transition-colors">
            Workspace
          </Link>
          <span className="text-body-sm text-fg-tertiary">© 2026 ECIP</span>
        </div>
      </div>
    </footer>
  );
}
