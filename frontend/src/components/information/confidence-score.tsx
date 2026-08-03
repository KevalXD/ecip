import { ConfidenceBar } from "@/components/ui/confidence-bar";
import { formatConfidence } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ConfidenceScore({
  confidence,
  className,
}: {
  confidence?: number;
  className?: string;
}) {
  const pct = formatConfidence(confidence);
  if (pct === undefined) {
    return <span className={cn("text-body-sm text-fg-tertiary", className)}>Confidence unavailable</span>;
  }
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline gap-2">
        <span className="text-heading-1 text-fg text-mono">{pct}%</span>
        <span className="text-caption">confidence</span>
      </div>
      <ConfidenceBar value={pct} size="lg" className="w-full" />
    </div>
  );
}
