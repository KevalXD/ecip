"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";

/**
 * Error counterpart to `EmptyState`/`LoadingState` — same layout and
 * dashed-border card language, tinted with the design system's `danger`
 * token instead of neutral surfaces. Used wherever a fetch through
 * `lib/api` fails.
 */
export function ErrorState({
  title = "Something went wrong",
  error,
  onRetry,
  className,
}: {
  title?: string;
  error?: unknown;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-danger/40 bg-danger-soft/40 px-6 py-16 text-center",
        className
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-lg bg-danger-soft text-danger">
        <AlertTriangle className="size-5" strokeWidth={1.75} />
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-heading-3 text-fg">{title}</h3>
        <p className="text-body-sm text-fg-secondary max-w-[42ch] mx-auto">{getErrorMessage(error)}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
