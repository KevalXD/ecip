import { cn } from "@/lib/utils";

/** Horizontal confidence indicator. Design system explicitly rejects gauges/speedometers. */
export function ConfidenceBar({
  value,
  size = "sm",
  className,
}: {
  /** 0–100 */
  value: number;
  size?: "sm" | "lg";
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn("h-1 overflow-hidden rounded-full bg-surface-hover", size === "sm" ? "w-16" : "flex-1")}>
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-mono text-[11px] text-fg-tertiary">{value}%</span>
    </div>
  );
}
