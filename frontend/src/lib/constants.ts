import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Boxes,
  FileStack,
  Share2,
  Sparkles,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
};

/**
 * Primary application navigation. Mirrors the backend's exposed
 * domain: Business Objects and Artifacts are implemented today;
 * Knowledge Graph and Insights are reserved routes for planned
 * backend capability (entity extraction, relationship discovery).
 */
export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Overview of enterprise context",
  },
  {
    label: "Business Objects",
    href: "/business-objects",
    icon: Boxes,
    description: "Projects, clients, vendors, contracts",
  },
  {
    label: "Artifacts",
    href: "/artifacts",
    icon: FileStack,
    description: "Ingested documents and records",
  },
  {
    label: "Knowledge Graph",
    href: "/knowledge-graph",
    icon: Share2,
    description: "Entity relationships",
  },
  {
    label: "Insights",
    href: "/insights",
    icon: Sparkles,
    description: "AI-generated recommendations",
  },
];

export const APP_NAME = "ECIP";
export const APP_FULL_NAME = "Enterprise Context Intelligence Platform";
