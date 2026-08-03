import { AlertTriangle, CheckCircle2, Quote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ConfidenceBar } from "@/components/ui/confidence-bar";

export function ContextIntelligenceVisual() {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <span className="text-label">Summary</span>
      <p className="mt-2 text-body-sm text-fg-secondary leading-relaxed">
        Rollout is blocked pending security sign-off; two teams referenced
        different approval owners.
      </p>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-caption">3 sources</span>
        <ConfidenceBar value={88} />
      </div>
    </div>
  );
}

export function KnowledgeGraphVisual() {
  const nodes = [
    { x: 30, y: 20, label: "Project" },
    { x: 110, y: 12, label: "Owner" },
    { x: 110, y: 55, label: "Vendor" },
    { x: 190, y: 34, label: "Contract" },
  ];
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <svg viewBox="0 0 220 75" className="w-full h-[110px]">
        <line x1={30} y1={20} x2={110} y2={12} stroke="var(--color-border-strong)" strokeWidth="1" />
        <line x1={30} y1={20} x2={110} y2={55} stroke="var(--color-border-strong)" strokeWidth="1" />
        <line x1={110} y1={55} x2={190} y2={34} stroke="var(--color-accent)" strokeWidth="1.25" />
        {nodes.map((n) => (
          <g key={n.label}>
            <circle cx={n.x} cy={n.y} r="4" fill="var(--color-ink)" stroke="var(--color-accent)" strokeWidth="1.25" />
            <text x={n.x} y={n.y - 9} textAnchor="middle" fontSize="7.5" fill="var(--color-fg-tertiary)" fontFamily="var(--font-geist-mono)">
              {n.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function ArtifactUnderstandingVisual() {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center justify-between">
        <span className="text-label">Evidence</span>
        <Badge variant="neutral">Email · Jun 12</Badge>
      </div>
      <div className="mt-2.5 flex items-start gap-2 rounded-md bg-surface-hover px-3 py-2.5">
        <Quote className="size-3.5 shrink-0 mt-0.5 text-fg-tertiary" strokeWidth={1.75} />
        <p className="text-body-sm text-fg-secondary italic leading-relaxed">
          &ldquo;We need security sign-off before this ships to prod.&rdquo;
        </p>
      </div>
    </div>
  );
}

export function ConflictDetectionVisual() {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center gap-2">
        <AlertTriangle className="size-4 text-warning" strokeWidth={1.75} />
        <span className="text-label text-warning">Contradiction detected</span>
      </div>
      <div className="mt-2.5 flex flex-col gap-1.5">
        <div className="flex items-center justify-between rounded-md bg-surface-hover px-3 py-2 text-body-sm text-fg-secondary">
          Contract A: Net-30 terms
          <Badge variant="neutral">Doc v2</Badge>
        </div>
        <div className="flex items-center justify-between rounded-md bg-surface-hover px-3 py-2 text-body-sm text-fg-secondary">
          Contract B: Net-45 terms
          <Badge variant="warning">Doc v3</Badge>
        </div>
      </div>
    </div>
  );
}

export function RecommendationEngineVisual() {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <span className="text-label">Recommended next</span>
      <div className="mt-2.5 flex flex-col gap-2">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="size-3.5 shrink-0 mt-0.5 text-success" strokeWidth={1.75} />
          <p className="text-body-sm text-fg-secondary">Verify vendor terms with legal before renewal.</p>
        </div>
        <div className="flex items-start gap-2">
          <CheckCircle2 className="size-3.5 shrink-0 mt-0.5 text-success" strokeWidth={1.75} />
          <p className="text-body-sm text-fg-secondary">Confirm security sign-off owner for Q3 rollout.</p>
        </div>
      </div>
    </div>
  );
}
