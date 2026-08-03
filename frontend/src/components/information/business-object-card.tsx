import Link from "next/link";
import { FileStack } from "lucide-react";
import { ConfidenceBar } from "@/components/ui/confidence-bar";
import { BusinessObjectStatusBadge } from "@/components/information/status-badge";
import { getBusinessObjectTypeMeta } from "@/lib/meta";
import { formatConfidence } from "@/lib/format";
import type { BusinessObject } from "@/lib/types";

export function BusinessObjectCard({ businessObject }: { businessObject: BusinessObject }) {
  const meta = getBusinessObjectTypeMeta(businessObject.type);
  const confidence = formatConfidence(businessObject.confidence);
  const artifactCount = businessObject.sourceCount;

  return (
    <Link href={`/business-objects/${businessObject.id}`}>
      <div className="group flex h-full flex-col gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-hover">
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-9 items-center justify-center rounded-md bg-surface-hover text-fg-secondary">
            <meta.icon className="size-[17px]" strokeWidth={1.75} />
          </span>
          <BusinessObjectStatusBadge status={businessObject.status} />
        </div>

        <div>
          <h3 className="text-heading-3 text-fg group-hover:text-fg">{businessObject.title}</h3>
          <p className="mt-1 text-caption">{meta.label}</p>
        </div>

        {businessObject.description && (
          <p className="text-body-sm text-fg-secondary line-clamp-2">{businessObject.description}</p>
        )}

        <div className="mt-auto flex items-center justify-between pt-2 border-t border-border">
          <span className="flex items-center gap-1.5 text-caption">
            <FileStack className="size-3.5" strokeWidth={1.75} />
            {artifactCount} artifact{artifactCount === 1 ? "" : "s"}
          </span>
          {confidence !== undefined && <ConfidenceBar value={confidence} />}
        </div>
      </div>
    </Link>
  );
}
