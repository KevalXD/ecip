import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * A restrained translucent surface — reserved for chrome that floats
 * above content (topbar, command palette, modals), not for general
 * cards. Deliberately subtle: a hairline border and light blur, no
 * heavy frosted-glass or saturation tricks.
 */
export function GlassPanel({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "border border-border-hairline bg-ink-raised/80 backdrop-blur-md",
        className
      )}
      {...props}
    />
  );
}
