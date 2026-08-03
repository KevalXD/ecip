"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, Ticket, FileText, MessageSquare, Database } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const FRAGMENTS = [
  { id: "f1", icon: Mail, label: "Design review thread", source: "Email", time: "Jun 12", rotate: -4, offsetY: 6 },
  { id: "f2", icon: Ticket, label: "SEC-4471", source: "Ticket", time: "Jun 14", rotate: 3, offsetY: -8 },
  { id: "f3", icon: FileText, label: "Vendor contract v3", source: "Document", time: "Jun 20", rotate: -2, offsetY: 10 },
  { id: "f4", icon: MessageSquare, label: "#platform-eng", source: "Chat", time: "Jun 21", rotate: 5, offsetY: -4 },
  { id: "f5", icon: Database, label: "Renewal record", source: "ERP", time: "Jun 22", rotate: -3, offsetY: 4 },
];

export function TransformationSection() {
  const [connected, setConnected] = useState(false);

  return (
    <Section id="transformation" className="border-b border-border">
      <Container>
        <Reveal>
          <SectionHeader
            eyebrow="How it works"
            title="Fragmented information becomes a single narrative"
            description="The same evidence, before and after ECIP reconstructs it. Nothing is summarized away — every item remains traceable."
          />
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mb-8 inline-flex rounded-md border border-border bg-surface p-1">
            <button
              onClick={() => setConnected(false)}
              className={cn(
                "rounded-[6px] px-3.5 py-1.5 text-body-sm font-medium transition-colors",
                !connected ? "bg-surface-hover text-fg" : "text-fg-tertiary hover:text-fg-secondary"
              )}
            >
              Before ECIP
            </button>
            <button
              onClick={() => setConnected(true)}
              className={cn(
                "rounded-[6px] px-3.5 py-1.5 text-body-sm font-medium transition-colors",
                connected ? "bg-surface-hover text-fg" : "text-fg-tertiary hover:text-fg-secondary"
              )}
            >
              After ECIP
            </button>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="min-h-[360px] rounded-lg border border-border bg-ink-raised px-6 py-10 sm:px-10">
            <AnimatePresence mode="wait">
              {!connected ? (
                <motion.div
                  key="fragmented"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-wrap items-center justify-center gap-5"
                >
                  {FRAGMENTS.map((f) => (
                    <div
                      key={f.id}
                      style={{ transform: `rotate(${f.rotate}deg) translateY(${f.offsetY}px)` }}
                      className="flex w-[168px] flex-col gap-1.5 rounded-md border border-border-strong/60 bg-surface/60 px-3 py-2.5 opacity-70"
                    >
                      <f.icon className="size-4 text-fg-tertiary" strokeWidth={1.75} />
                      <span className="text-body-sm text-fg-secondary truncate">{f.label}</span>
                      <span className="text-mono text-[10.5px] text-fg-tertiary">
                        {f.source} · {f.time}
                      </span>
                    </div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="connected"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="mx-auto flex max-w-[520px] flex-col"
                >
                  {FRAGMENTS.map((f, i) => (
                    <motion.div
                      key={f.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                      className="relative flex gap-4 pb-7 last:pb-0"
                    >
                      {i < FRAGMENTS.length - 1 && (
                        <span className="absolute left-[15px] top-8 h-full w-px bg-border-strong" aria-hidden />
                      )}
                      <span className="z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent">
                        <f.icon className="size-[15px]" strokeWidth={1.75} />
                      </span>
                      <div className="flex flex-1 items-center justify-between gap-3 rounded-md border border-border bg-surface px-3.5 py-2.5">
                        <div className="min-w-0">
                          <p className="text-body-sm text-fg truncate">{f.label}</p>
                          <p className="text-mono text-[11px] text-fg-tertiary">{f.source}</p>
                        </div>
                        <span className="text-mono text-[11px] text-fg-tertiary shrink-0">{f.time}</span>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
