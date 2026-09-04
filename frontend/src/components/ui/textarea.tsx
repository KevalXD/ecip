import * as React from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "w-full resize-none rounded-md border border-border bg-surface px-3 py-2 text-body-sm text-fg placeholder:text-fg-tertiary outline-none transition-colors focus:border-border-strong",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";
