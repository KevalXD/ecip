import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { BusinessObjectStatus, ProcessingStatus } from "@/lib/types";

// Matches backend/prisma/schema.prisma `BusinessObjectStatus` exactly.
const BUSINESS_OBJECT_STATUS_MAP: Record<BusinessObjectStatus, { label: string; variant: NonNullable<BadgeProps["variant"]> }> = {
  DISCOVERED: { label: "Discovered", variant: "neutral" },
  ACTIVE: { label: "Active", variant: "success" },
  UNDER_REVIEW: { label: "Under review", variant: "warning" },
  RESOLVED: { label: "Resolved", variant: "info" },
  ARCHIVED: { label: "Archived", variant: "outline" },
};

// Matches backend/prisma/schema.prisma `ProcessingStatus` exactly.
const PROCESSING_STATUS_MAP: Record<ProcessingStatus, { label: string; variant: NonNullable<BadgeProps["variant"]> }> = {
  UPLOADED: { label: "Uploaded", variant: "neutral" },
  QUEUED: { label: "Queued", variant: "neutral" },
  PROCESSING: { label: "Processing", variant: "info" },
  PROCESSED: { label: "Processed", variant: "success" },
  FAILED: { label: "Failed", variant: "danger" },
};

export function BusinessObjectStatusBadge({ status }: { status: BusinessObjectStatus }) {
  const { label, variant } = BUSINESS_OBJECT_STATUS_MAP[status];
  return (
    <Badge variant={variant} dot>
      {label}
    </Badge>
  );
}

export function ProcessingStatusBadge({ status }: { status: ProcessingStatus }) {
  const { label, variant } = PROCESSING_STATUS_MAP[status];
  return (
    <Badge variant={variant} dot className={status === "PROCESSING" ? "[&>span]:animate-pulse" : undefined}>
      {label}
    </Badge>
  );
}
