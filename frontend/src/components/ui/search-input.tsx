"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: string;
  onChange: (value: string) => void;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ value, onChange, className, placeholder = "Search…", ...props }, ref) => {
    return (
      <div className={cn("relative flex items-center", className)}>
        <Search className="pointer-events-none absolute left-3 size-4 text-fg-tertiary" strokeWidth={1.75} />
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-9 w-full rounded-md border border-border bg-surface pl-9 pr-8 text-body-sm text-fg placeholder:text-fg-tertiary outline-none transition-colors focus:border-border-strong"
          {...props}
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 flex size-5 items-center justify-center rounded text-fg-tertiary hover:text-fg-secondary"
          >
            <X className="size-3.5" strokeWidth={1.75} />
          </button>
        )}
      </div>
    );
  }
);
SearchInput.displayName = "SearchInput";
