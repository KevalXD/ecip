import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-border px-6 py-16 text-center",
        className
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-lg bg-surface-hover text-fg-secondary">
        <Icon className="size-5" strokeWidth={1.75} />
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-heading-3 text-fg">{title}</h3>
        {description && (
          <p className="text-body-sm text-fg-secondary max-w-[42ch] mx-auto">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
