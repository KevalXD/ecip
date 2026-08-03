import { FilePlus, Sparkles, RefreshCw, AlertTriangle, type LucideIcon } from "lucide-react";
import { formatRelativeTime } from "@/lib/format";
import type { ActivityItem } from "@/lib/types";

const KIND_META: Record<ActivityItem["kind"], { icon: LucideIcon; className: string }> = {
  artifact_added: { icon: FilePlus, className: "text-info" },
  insight_generated: { icon: Sparkles, className: "text-accent" },
  status_changed: { icon: RefreshCw, className: "text-fg-tertiary" },
  conflict_detected: { icon: AlertTriangle, className: "text-warning" },
};

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <ul className="flex flex-col">
      {items.map((item, i) => {
        const meta = KIND_META[item.kind];
        return (
          <li key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
            {i < items.length - 1 && (
              <span className="absolute left-[13px] top-7 h-full w-px bg-border" aria-hidden />
            )}
            <span className="z-10 flex size-[26px] shrink-0 items-center justify-center rounded-full border border-border bg-ink-raised">
              <meta.icon className={`size-3.5 ${meta.className}`} strokeWidth={1.75} />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-body-sm text-fg-secondary">
                {item.label} <span className="text-fg">{item.targetLabel}</span>
              </p>
              <span className="text-mono text-[11px] text-fg-tertiary">{formatRelativeTime(item.timestamp)}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
