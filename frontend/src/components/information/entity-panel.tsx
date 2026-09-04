import { ENTITY_KIND_META } from "@/lib/meta";
import { ConfidenceBar } from "@/components/ui/confidence-bar";
import type { Entity } from "@/lib/types";

/**
 * One extracted entity, shown as a row: kind icon, canonical label, a
 * mention-count badge when an entity was mentioned more than once
 * (proof the exact-match resolution in repository.ts actually merged
 * occurrences rather than creating a duplicate row), and its average
 * mention confidence as the same ConfidenceBar used elsewhere in the
 * design system. No excerpt shown inline — kept to a scan-friendly
 * single line; the excerpt lives in `mentions[].excerpt` for a future
 * expand-on-click affordance rather than being added here.
 */
export function EntityRow({ entity }: { entity: Entity }) {
  const meta = ENTITY_KIND_META[entity.kind];

  return (
    <div className="flex items-center gap-3 rounded-md border border-border bg-surface px-3.5 py-3 transition-colors hover:border-border-strong hover:bg-surface-hover">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-surface-hover text-fg-tertiary">
        <meta.icon className="size-[15px]" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-body-sm text-fg truncate">{entity.canonicalLabel}</p>
        <p className="text-mono text-[11px] text-fg-tertiary">
          {meta.label}
          {entity.mentionCount > 1 && ` · ${entity.mentionCount} mentions`}
        </p>
      </div>
      <ConfidenceBar value={Math.round(entity.averageConfidence * 100)} />
    </div>
  );
}

export function EntityPanel({ entities }: { entities: Entity[] }) {
  return (
    <div className="flex flex-col gap-2">
      {entities.map((entity) => (
        <EntityRow key={entity.id} entity={entity} />
      ))}
    </div>
  );
}
