import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap select-none " +
    "rounded-md text-sm font-medium transition-colors duration-150 " +
    "disabled:pointer-events-none disabled:opacity-40 " +
    "active:scale-[0.98] transition-transform",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-fg-on-accent hover:bg-accent-hover active:bg-accent-active shadow-[0_1px_0_0_rgba(255,255,255,0.15)_inset]",
        secondary:
          "bg-surface text-fg border border-border hover:bg-surface-hover hover:border-border-strong",
        ghost: "text-fg-secondary hover:text-fg hover:bg-surface",
        outline:
          "border border-border-strong text-fg bg-transparent hover:bg-surface",
        danger: "bg-danger text-fg hover:brightness-110",
        link: "text-accent hover:text-accent-hover underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        sm: "h-8 px-3 text-[13px]",
        md: "h-9 px-4",
        lg: "h-11 px-5 text-[15px]",
        icon: "h-9 w-9 shrink-0 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 className="size-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
