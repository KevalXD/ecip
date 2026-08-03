import { AppShell } from "@/components/layout/app-shell";

/**
 * Layout for the internal product surface (dashboard, business objects,
 * artifacts, knowledge graph, insights). Applies the sidebar + topbar
 * workspace chrome. The marketing route group intentionally does not
 * use this layout — the landing page has its own minimal header.
 */
export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
