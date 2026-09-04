"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { scaleIn, fadeIn } from "@/components/motion/variants";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Minimal, dependency-free modal. Uses the `scaleIn` variant already
 * defined in `components/motion/variants.ts` for exactly this purpose
 * (modals/popovers) — this is its first real use, for the Business
 * Object / Artifact create forms.
 */
export function Dialog({ open, onClose, title, description, children, className }: DialogProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            key="backdrop"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={fadeIn}
            className="absolute inset-0 bg-ink/80 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={scaleIn}
            className={cn(
              "relative z-10 flex w-full max-w-md flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-md max-h-[90vh] overflow-y-auto",
              className
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-heading-3 text-fg">{title}</h2>
                {description && <p className="mt-1 text-body-sm text-fg-secondary">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="flex size-7 shrink-0 items-center justify-center rounded-md text-fg-tertiary hover:bg-surface-hover hover:text-fg-secondary"
              >
                <X className="size-4" strokeWidth={1.75} />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
