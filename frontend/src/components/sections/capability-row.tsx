import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

export function CapabilityRow({
  icon: Icon,
  eyebrow,
  title,
  description,
  visual,
  reverse = false,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  visual: ReactNode;
  reverse?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16",
        "border-b border-border last:border-b-0"
      )}
    >
      <Reveal className={cn(reverse && "lg:order-2")}>
        <span className="flex size-9 items-center justify-center rounded-md bg-surface-hover text-accent">
          <Icon className="size-[18px]" strokeWidth={1.75} />
        </span>
        <span className="mt-4 block text-label text-fg-tertiary">{eyebrow}</span>
        <h3 className="mt-1.5 text-heading-1 text-fg">{title}</h3>
        <p className="mt-3 text-body text-fg-secondary max-w-[46ch]">{description}</p>
      </Reveal>
      <Reveal delay={0.08} className={cn(reverse && "lg:order-1")}>
        {visual}
      </Reveal>
    </div>
  );
}
