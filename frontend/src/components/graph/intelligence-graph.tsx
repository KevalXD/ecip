"use client";

import { motion } from "framer-motion";
import { graphLayers, graphEdges, tracedPath, type GraphNode } from "@/lib/graph-data";

const COLUMN_X = [90, 350, 610, 890];
const TOP = 56;
const BOTTOM = 400;
const NODE_W = 176;
const NODE_H = 52;

type Placed = { id: string; x: number; y: number; node: GraphNode };

function layout(): Placed[] {
  const placed: Placed[] = [];
  graphLayers.forEach((layer, colIndex) => {
    const n = layer.nodes.length;
    layer.nodes.forEach((node, i) => {
      const y = n === 1 ? (TOP + BOTTOM) / 2 : TOP + (i * (BOTTOM - TOP)) / (n - 1);
      placed.push({ id: node.id, x: COLUMN_X[colIndex], y, node });
    });
  });
  return placed;
}

function isTraced(fromId: string, toId: string) {
  for (let i = 0; i < tracedPath.length - 1; i++) {
    if (tracedPath[i] === fromId && tracedPath[i + 1] === toId) return true;
  }
  return false;
}

export function IntelligenceGraph() {
  const placed = layout();
  const byId = Object.fromEntries(placed.map((p) => [p.id, p]));

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 1050 440"
        className="w-full min-w-[720px]"
        role="img"
        aria-label="Diagram showing Business Objects connecting through Relationships to Artifacts, producing Insights"
      >
        {/* Column headers */}
        {graphLayers.map((layer, i) => (
          <foreignObject key={layer.key} x={COLUMN_X[i] - NODE_W / 2} y={0} width={NODE_W} height={40}>
            <div className="flex flex-col items-center text-center">
              <span className="text-label">{layer.title}</span>
            </div>
          </foreignObject>
        ))}

        {/* Edges */}
        <g>
          {graphEdges.map((edge, i) => {
            const from = byId[edge.from];
            const to = byId[edge.to];
            if (!from || !to) return null;
            const x1 = from.x + NODE_W / 2;
            const x2 = to.x - NODE_W / 2;
            const traced = isTraced(edge.from, edge.to);
            const path = `M ${x1} ${from.y} C ${(x1 + x2) / 2} ${from.y}, ${(x1 + x2) / 2} ${to.y}, ${x2} ${to.y}`;
            return (
              <motion.path
                key={`${edge.from}-${edge.to}-${i}`}
                d={path}
                fill="none"
                stroke={traced ? "var(--color-accent)" : "var(--color-border-strong)"}
                strokeWidth={traced ? 1.75 : 1.25}
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.9, delay: 0.15 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
              />
            );
          })}
        </g>

        {/* Nodes */}
        <g>
          {placed.map((p, i) => {
            const traced = tracedPath.includes(p.id);
            return (
              <motion.g
                key={p.id}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.4, delay: 0.05 * i, ease: [0.16, 1, 0.3, 1] }}
              >
                <foreignObject x={p.x - NODE_W / 2} y={p.y - NODE_H / 2} width={NODE_W} height={NODE_H}>
                  <div
                    className={
                      "flex h-full flex-col justify-center rounded-md border px-3 py-1.5 " +
                      (traced
                        ? "border-accent-border bg-accent-soft"
                        : "border-border bg-surface")
                    }
                  >
                    <span className="truncate text-[12px] font-medium text-fg leading-tight">
                      {p.node.label}
                    </span>
                    <span className="truncate text-[10.5px] text-mono text-fg-tertiary leading-tight">
                      {p.node.sublabel}
                    </span>
                  </div>
                </foreignObject>
              </motion.g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
