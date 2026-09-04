import Link from "next/link";
import type { Insight, InsightSeverity } from "@/lib/insights/build-insights";
import { cn } from "@/lib/utils";

const SEVERITY_STYLE: Record<InsightSeverity, { border: string; iconBg: string; iconText: string }> = {
  danger: { border: "border-danger/40", iconBg: "bg-danger-soft", iconText: "text-danger" },
  warning: { border: "border-warning/40", iconBg: "bg-warning-soft", iconText: "text-warning" },
  info: { border: "border-border", iconBg: "bg-surface-hover", iconText: "text-fg-secondary" },
};

export function InsightCard({ insight }: { insight: Insight }) {
  const style = SEVERITY_STYLE[insight.severity];
  const overflow = insight.count - insight.items.length;

  return (
    <div className={cn("flex flex-col gap-3 rounded-lg border bg-surface p-4", style.border)}>
      <div className="flex items-start gap-3">
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-md", style.iconBg, style.iconText)}>
          <insight.icon className="size-[17px]" strokeWidth={1.75} />
        </span>
        <div>
          <h3 className="text-body font-medium text-fg">{insight.title}</h3>
          <p className="mt-0.5 text-body-sm text-fg-secondary">{insight.description}</p>
        </div>
      </div>

      <ul className="flex flex-col gap-1 pl-[3.25rem]">
        {insight.items.map((item) => (
          <li key={item.href + item.label}>
            <Link href={item.href} className="text-body-sm text-accent hover:underline truncate block">
              {item.label}
            </Link>
          </li>
        ))}
        {overflow > 0 && <li className="text-caption text-fg-tertiary">+{overflow} more</li>}
      </ul>
    </div>
  );
}
