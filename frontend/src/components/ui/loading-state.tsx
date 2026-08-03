"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * The platform's signature motion idea, in miniature: scattered
 * fragments resolving into a single point — "reconstructing context".
 * Used wherever the app is fetching or processing data.
 */
function ResolveGlyph({ size = 20 }: { size?: number }) {
  const points = [
    { x: 2, y: 2 }, { x: 18, y: 4 }, { x: 4, y: 18 }, { x: 17, y: 17 },
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden>
      {points.map((p, i) => (
        <motion.circle
          key={i}
          r="1.6"
          fill="var(--color-accent)"
          initial={{ cx: p.x, cy: p.y, opacity: 0.35 }}
          animate={{ cx: [p.x, 10, p.x], cy: [p.y, 10, p.y], opacity: [0.35, 1, 0.35] }}
          transition={{
            duration: 1.6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.12,
          }}
        />
      ))}
    </svg>
  );
}

export function LoadingState({
  label = "Loading",
  className,
  fullBleed = false,
}: {
  label?: string;
  className?: string;
  fullBleed?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-fg-tertiary",
        fullBleed ? "min-h-[320px]" : "py-16",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <ResolveGlyph />
      <span className="text-caption">{label}</span>
    </div>
  );
}

/** Inline skeleton block for cards/rows/text while content resolves. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-surface-hover", className)}
      aria-hidden
    />
  );
}
