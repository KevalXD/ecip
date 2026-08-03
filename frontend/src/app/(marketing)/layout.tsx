import { MarketingHeader } from "@/components/layout/marketing-header";
import { MarketingFooter } from "@/components/layout/marketing-footer";

/**
 * Layout for the public marketing surface (currently just "/"). Uses a
 * lightweight header/footer instead of the internal AppShell — the
 * landing page is a storytelling experience, not a workspace view.
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-ink">
      <MarketingHeader />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
    </div>
  );
}
