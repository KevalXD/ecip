"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { buildKnowledgeGraphLayout } from "@/lib/graph/build-knowledge-graph";
import { getBusinessObjectTypeMeta, ARTIFACT_TYPE_META } from "@/lib/meta";
import type { BusinessObject, BusinessObjectStatus, ProcessingStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const HUB_STATUS_COLOR: Record<BusinessObjectStatus, string> = {
  DISCOVERED: "border-border-strong",
  ACTIVE: "border-success",
  UNDER_REVIEW: "border-warning",
  RESOLVED: "border-info",
  ARCHIVED: "border-border",
};

const HUB_STATUS_DOT: Record<BusinessObjectStatus, string> = {
  DISCOVERED: "bg-fg-tertiary",
  ACTIVE: "bg-success",
  UNDER_REVIEW: "bg-warning",
  RESOLVED: "bg-info",
  ARCHIVED: "bg-fg-tertiary",
};

const SPOKE_STATUS_COLOR: Record<ProcessingStatus, string> = {
  UPLOADED: "border-border",
  QUEUED: "border-border",
  PROCESSING: "border-info",
  PROCESSED: "border-success",
  FAILED: "border-danger",
};

const HUB_W = 176;
const HUB_H = 54;
const SPOKE_W = 140;
const SPOKE_H = 38;

export function KnowledgeGraph({ businessObjects }: { businessObjects: BusinessObject[] }) {
  const { hubs, spokes, edges, viewBox } = buildKnowledgeGraphLayout(businessObjects);
  const nodeById = Object.fromEntries([
    ...hubs.map((h) => [h.id, h] as const),
    ...spokes.map((s) => [s.id, s] as const),
  ]);

  return (
    <div className="w-full overflow-auto rounded-lg border border-border bg-surface">
      <svg viewBox={viewBox} className="w-full aspect-square min-w-[560px]" role="img" aria-label="Knowledge graph of business objects and their linked artifacts">
        {/* Edges */}
        <g>
          {edges.map((edge, i) => {
            const from = nodeById[edge.fromId];
            const to = nodeById[edge.toId];
            if (!from || !to) return null;
            return (
              <motion.line
                key={`${edge.fromId}-${edge.toId}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="var(--color-border-strong)"
                strokeWidth={1}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ duration: 0.5, delay: 0.15 + i * 0.01 }}
              />
            );
          })}
        </g>

        {/* Spoke nodes (artifacts) */}
        <g>
          {spokes.map((spoke, i) => {
            const meta = ARTIFACT_TYPE_META[spoke.artifact.type];
            return (
              <motion.g
                key={spoke.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.2 + i * 0.015 }}
              >
                <foreignObject x={spoke.x - SPOKE_W / 2} y={spoke.y - SPOKE_H / 2} width={SPOKE_W} height={SPOKE_H}>
                  <div
                    title={`${spoke.artifact.title} · ${meta.label} · ${spoke.artifact.processingStatus}`}
                    className={cn(
                      "flex h-full items-center gap-1.5 rounded-md border bg-surface px-2 py-1",
                      SPOKE_STATUS_COLOR[spoke.artifact.processingStatus]
                    )}
                  >
                    <meta.icon className="size-3 shrink-0 text-fg-tertiary" strokeWidth={1.75} />
                    <span className="truncate text-[10.5px] text-fg-secondary leading-tight">{spoke.artifact.title}</span>
                  </div>
                </foreignObject>
              </motion.g>
            );
          })}
        </g>

        {/* Hub nodes (business objects) */}
        <g>
          {hubs.map((hub, i) => {
            const meta = getBusinessObjectTypeMeta(hub.businessObject.type);
            return (
              <motion.g
                key={hub.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, delay: 0.05 * i }}
              >
                <foreignObject x={hub.x - HUB_W / 2} y={hub.y - HUB_H / 2} width={HUB_W} height={HUB_H}>
                  <Link
                    href={`/business-objects/${hub.id}`}
                    title={`${hub.businessObject.title} · ${meta.label}`}
                    className={cn(
                      "flex h-full flex-col justify-center gap-0.5 rounded-md border-2 bg-surface px-3 py-1.5 shadow-sm hover:bg-surface-hover transition-colors",
                      HUB_STATUS_COLOR[hub.businessObject.status]
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={cn("size-1.5 shrink-0 rounded-full", HUB_STATUS_DOT[hub.businessObject.status])} />
                      <span className="truncate text-[12px] font-medium text-fg leading-tight">{hub.businessObject.title}</span>
                    </div>
                    <span className="truncate text-[10.5px] text-mono text-fg-tertiary leading-tight pl-3">{meta.label}</span>
                  </Link>
                </foreignObject>
              </motion.g>
            );
          })}
        </g>
      </svg>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border px-4 py-3 text-caption">
        <span className="text-fg-tertiary">Business object status:</span>
        {(Object.keys(HUB_STATUS_DOT) as BusinessObjectStatus[]).map((status) => (
          <span key={status} className="flex items-center gap-1.5">
            <span className={cn("size-1.5 rounded-full", HUB_STATUS_DOT[status])} />
            {status.replace("_", " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}
          </span>
        ))}
      </div>
    </div>
  );
}
