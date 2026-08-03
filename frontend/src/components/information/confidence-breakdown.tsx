import { ConfidenceBar } from "@/components/ui/confidence-bar";
import { formatConfidence } from "@/lib/format";
import type { BusinessObject } from "@/lib/types";

export function ConfidenceBreakdown({ businessObjects }: { businessObjects: BusinessObject[] }) {
  const ranked = [...businessObjects]
    .filter((bo) => bo.confidence !== undefined)
    .sort((a, b) => (b.confidence ?? 0) - (a.confidence ?? 0));

  return (
    <div className="flex flex-col gap-3">
      {ranked.map((bo) => {
        const confidence = formatConfidence(bo.confidence);
        if (confidence === undefined) return null;
        return (
          <div key={bo.id} className="flex items-center justify-between gap-3">
            <span className="text-body-sm text-fg-secondary truncate">{bo.title}</span>
            <ConfidenceBar value={confidence} />
          </div>
        );
      })}
    </div>
  );
}
