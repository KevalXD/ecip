import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
}

/**
 * A styled native <select>. Chosen over a custom listbox for this
 * session to stay within scope — keyboard/screen-reader behavior comes
 * for free. Swap for a Radix-based Select if richer options (icons,
 * multi-select) are needed later.
 */
export const FilterSelect = React.forwardRef<HTMLSelectElement, FilterSelectProps>(
  ({ label, className, children, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          ref={ref}
          aria-label={label}
          className={cn(
            "h-9 appearance-none rounded-md border border-border bg-surface pl-3 pr-8 text-body-sm text-fg outline-none transition-colors focus:border-border-strong cursor-pointer",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 text-fg-tertiary" strokeWidth={1.75} />
      </div>
    );
  }
);
FilterSelect.displayName = "FilterSelect";
