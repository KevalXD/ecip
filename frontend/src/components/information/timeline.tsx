"use client";

import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { formatDate, formatConfidence } from "@/lib/format";
import type { TimelineEvent as TimelineEventType } from "@/lib/types";
import { staggerContainer, staggerItem } from "@/components/motion/variants";

export function Timeline({ events }: { events: TimelineEventType[] }) {
  if (events.length === 0) {
    return <p className="text-body-sm text-fg-tertiary">No timeline events yet.</p>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={staggerContainer}
      className="flex flex-col"
    >
      {events.map((event, i) => (
        <TimelineEventRow key={event.id} event={event} isLast={i === events.length - 1} />
      ))}
    </motion.div>
  );
}

function TimelineEventRow({ event, isLast }: { event: TimelineEventType; isLast: boolean }) {
  const confidence = formatConfidence(event.confidence);
  return (
    <motion.div variants={staggerItem} className="relative flex gap-4 pb-7 last:pb-0">
      {!isLast && <span className="absolute left-[15px] top-8 h-full w-px bg-border-strong" aria-hidden />}
      <span className="z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface text-fg-tertiary">
        <FileText className="size-[14px]" strokeWidth={1.75} />
      </span>
      <div className="flex-1 rounded-md border border-border bg-surface px-3.5 py-3">
        <div className="flex items-start justify-between gap-3">
          <p className="text-body-sm text-fg leading-snug">{event.title}</p>
          <span className="text-mono text-[11px] text-fg-tertiary shrink-0">{formatDate(event.timestamp)}</span>
        </div>
        {event.description && (
          <p className="mt-1 text-body-sm text-fg-secondary">{event.description}</p>
        )}
        {confidence !== undefined && (
          <span className="mt-2 inline-block text-mono text-[11px] text-fg-tertiary">
            {confidence}% confidence
          </span>
        )}
      </div>
    </motion.div>
  );
}
