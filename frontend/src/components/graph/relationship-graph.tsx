"use client";

import { motion } from "framer-motion";
import { Building2, FileStack, User } from "lucide-react";
import type { Relationship } from "@/lib/types";

const TARGET_ICON = { businessObject: Building2, artifact: FileStack, person: User } as const;

export function RelationshipGraph({
  centerLabel,
  relationships,
}: {
  centerLabel: string;
  relationships: Relationship[];
}) {
  if (relationships.length === 0) {
    return <p className="text-body-sm text-fg-tertiary">No relationships discovered yet.</p>;
  }

  const width = 560;
  const height = 320;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 128;

  const positioned = relationships.map((rel, i) => {
    const angle = (i / relationships.length) * Math.PI * 2 - Math.PI / 2;
    return {
      rel,
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  });

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[480px]" role="img" aria-label={`Relationships for ${centerLabel}`}>
        {positioned.map(({ rel, x, y }, i) => (
          <motion.line
            key={`line-${rel.id}`}
            x1={cx}
            y1={cy}
            x2={x}
            y2={y}
            stroke="var(--color-border-strong)"
            strokeWidth={1.25}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}

        {/* Center node */}
        <g>
          <circle cx={cx} cy={cy} r={44} fill="var(--color-accent-soft)" stroke="var(--color-accent-border)" strokeWidth={1.5} />
          <foreignObject x={cx - 40} y={cy - 18} width={80} height={36}>
            <div className="flex h-full items-center justify-center text-center">
              <span className="text-[11px] font-medium leading-tight text-fg line-clamp-2">{centerLabel}</span>
            </div>
          </foreignObject>
        </g>

        {positioned.map(({ rel, x, y }, i) => {
          const Icon = TARGET_ICON[rel.targetType];
          return (
            <motion.g
              key={rel.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: 0.2 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
            >
              <circle cx={x} cy={y} r={28} fill="var(--color-surface)" stroke="var(--color-border-strong)" strokeWidth={1.25} />
              <foreignObject x={x - 44} y={y - 15} width={88} height={30}>
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Icon className="size-3 text-fg-tertiary" strokeWidth={1.75} />
                </div>
              </foreignObject>
              <foreignObject x={x - 60} y={y + 18} width={120} height={34}>
                <div className="flex flex-col items-center text-center">
                  <span className="text-[10px] text-fg-tertiary">{rel.label}</span>
                  <span className="text-[11px] font-medium text-fg-secondary truncate max-w-[110px]">{rel.targetLabel}</span>
                </div>
              </foreignObject>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
