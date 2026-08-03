import * as React from "react";
import { cn } from "@/lib/utils";

type SectionProps = React.HTMLAttributes<HTMLElement> & {
  as?: "section" | "div";
};

/** Enforces the app's vertical rhythm between stacked page sections. */
export function Section({ className, as: Tag = "section", ...props }: SectionProps) {
  return <Tag className={cn("py-10 lg:py-14", className)} {...props} />;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="flex flex-col gap-1.5">
        {eyebrow && <span className="text-label text-accent">{eyebrow}</span>}
        <h2 className="text-heading-1 text-fg">{title}</h2>
        {description && <p className="text-body text-fg-secondary max-w-[60ch]">{description}</p>}
      </div>
      {action}
    </div>
  );
}
