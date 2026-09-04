import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

/**
 * Plain text input, styled to match `FilterSelect`/`SearchInput` (same
 * height, border, and focus treatment). Used by the create forms for
 * Business Objects and Artifacts.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "h-9 w-full rounded-md border border-border bg-surface px-3 text-body-sm text-fg placeholder:text-fg-tertiary outline-none transition-colors focus:border-border-strong",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";
