import { ArrowUp, ArrowDown, Minus } from "lucide-react";
import type { Kpi } from "@/lib/types";
import { cn } from "@/lib/utils";

const TREND_META = {
  up: { icon: ArrowUp, className: "text-success" },
  down: { icon: ArrowDown, className: "text-danger" },
  flat: { icon: Minus, className: "text-fg-tertiary" },
} as const;

export function KpiCard({ kpi }: { kpi: Kpi }) {
  const trend = kpi.trend ? TREND_META[kpi.trend] : undefined;
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <span className="text-label">{kpi.label}</span>
      <div className="mt-2 flex items-end justify-between gap-2">
        <span className="text-display-2 text-fg text-mono">{kpi.value}</span>
        {kpi.delta && trend && (
          <span className={cn("flex items-center gap-1 text-body-sm mb-1", trend.className)}>
            <trend.icon className="size-3" strokeWidth={2.25} />
            {kpi.delta}
          </span>
        )}
      </div>
    </div>
  );
}
