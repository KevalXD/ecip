import { Quote } from "lucide-react";
import { ConfidenceBar } from "@/components/ui/confidence-bar";
import { formatConfidence } from "@/lib/format";
import type { EvidenceReference } from "@/lib/types";

export function EvidenceCard({ evidence }: { evidence: EvidenceReference }) {
  const confidence = formatConfidence(evidence.confidence);
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-caption">{evidence.sourceLabel}</span>
        {confidence !== undefined && <ConfidenceBar value={confidence} />}
      </div>
      <div className="mt-2.5 flex items-start gap-2 rounded-md bg-surface-hover px-3 py-2.5">
        <Quote className="size-3.5 shrink-0 mt-0.5 text-fg-tertiary" strokeWidth={1.75} />
        <p className="text-body-sm text-fg-secondary italic leading-relaxed">&ldquo;{evidence.excerpt}&rdquo;</p>
      </div>
    </div>
  );
}
