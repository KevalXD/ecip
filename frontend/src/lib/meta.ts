import {
  Briefcase,
  Building2,
  Truck,
  User,
  Package,
  FileSignature,
  CircleDashed,
  Mail,
  FileText,
  File,
  MessageSquare,
  FileSpreadsheet,
  Image as ImageIcon,
  Boxes,
  Calendar,
  Banknote,
  Link2,
  Tag,
  type LucideIcon,
} from "lucide-react";
import type { ArtifactType, EntityKind } from "@/lib/types";

// `BusinessObject.type` is a free-form string on the backend (see
// lib/types.ts), not a closed enum. This map covers the conventional
// values used by seed/demo data; `getBusinessObjectTypeMeta` below falls
// back gracefully for anything else so the UI never breaks on an
// unrecognized type.
export const KNOWN_BUSINESS_OBJECT_TYPES = [
  "PROJECT",
  "CLIENT",
  "VENDOR",
  "EMPLOYEE",
  "PRODUCT",
  "CONTRACT",
  "OTHER",
] as const;

const BUSINESS_OBJECT_TYPE_ICON: Record<string, LucideIcon> = {
  PROJECT: Briefcase,
  CLIENT: Building2,
  VENDOR: Truck,
  EMPLOYEE: User,
  PRODUCT: Package,
  CONTRACT: FileSignature,
  OTHER: CircleDashed,
};

/** Human label + icon for a Business Object type string. Handles any
 * value gracefully since `type` isn't a closed enum on the backend. */
export function getBusinessObjectTypeMeta(type: string): { label: string; icon: LucideIcon } {
  const icon = BUSINESS_OBJECT_TYPE_ICON[type.toUpperCase()] ?? Boxes;
  const label = type
    .toLowerCase()
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  return { label: label || type, icon };
}

/** Retained for compatibility with call sites that only need the known,
 * fixed set (e.g. building a "suggested types" list). */
export const BUSINESS_OBJECT_TYPE_META: Record<string, { label: string; icon: LucideIcon }> =
  Object.fromEntries(
    KNOWN_BUSINESS_OBJECT_TYPES.map((type) => [type, getBusinessObjectTypeMeta(type)])
  );

// `Artifact.type` IS a real, closed Prisma enum — safe to key exhaustively.
export const ARTIFACT_TYPE_META: Record<ArtifactType, { label: string; icon: LucideIcon }> = {
  PDF: { label: "PDF", icon: FileText },
  EMAIL: { label: "Email", icon: Mail },
  CHAT: { label: "Chat", icon: MessageSquare },
  SPREADSHEET: { label: "Spreadsheet", icon: FileSpreadsheet },
  DOCUMENT: { label: "Document", icon: File },
  IMAGE: { label: "Image", icon: ImageIcon },
  OTHER: { label: "Other", icon: CircleDashed },
};

// `Entity.kind` IS a real, closed Prisma enum (Tier 2 Step 5) — safe to
// key exhaustively, same as ARTIFACT_TYPE_META above.
export const ENTITY_KIND_META: Record<EntityKind, { label: string; icon: LucideIcon }> = {
  PERSON: { label: "Person", icon: User },
  ORGANIZATION: { label: "Organization", icon: Building2 },
  DATE: { label: "Date", icon: Calendar },
  AMOUNT: { label: "Amount", icon: Banknote },
  BUSINESS_OBJECT_REFERENCE: { label: "Reference", icon: Link2 },
  OTHER: { label: "Other", icon: Tag },
};

