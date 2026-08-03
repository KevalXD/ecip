import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ConfidenceBar } from "@/components/ui/confidence-bar";
import { formatConfidence, formatRelativeTime } from "@/lib/format";
import type { IntelligenceBrief } from "@/lib/types";

export function BriefCard({ brief }: { brief: IntelligenceBrief }) {
  const confidence = formatConfidence(brief.confidence);
  return (
    <Link href={`/business-objects/${brief.businessObjectId}`}>
      <div className="group flex h-full flex-col gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-hover">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-heading-3 text-fg">{brief.title}</h3>
          <ArrowUpRight className="size-4 shrink-0 text-fg-tertiary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
        <p className="text-body-sm text-fg-secondary leading-relaxed">{brief.summary}</p>
        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="text-caption">
            {brief.sourceCount} sources · {formatRelativeTime(brief.generatedAt)}
          </span>
          {confidence !== undefined && <ConfidenceBar value={confidence} />}
        </div>
      </div>
    </Link>
  );
}
