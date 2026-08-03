import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-5 whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "bg-surface-hover border-border text-fg-secondary",
        accent: "bg-accent-soft border-accent-border text-accent",
        info: "bg-info-soft border-transparent text-info",
        success: "bg-success-soft border-transparent text-success",
        warning: "bg-warning-soft border-transparent text-warning",
        danger: "bg-danger-soft border-transparent text-danger",
        outline: "bg-transparent border-border-strong text-fg-secondary",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export function Badge({ className, variant, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && (
        <span
          className="size-1.5 rounded-full bg-current"
          aria-hidden
        />
      )}
      {children}
    </span>
  );
}
