import Link from "next/link";
import { ProcessingStatusBadge } from "@/components/information/status-badge";
import { ARTIFACT_TYPE_META } from "@/lib/meta";
import { formatDate } from "@/lib/format";
import type { Artifact } from "@/lib/types";

export function ArtifactRow({ artifact }: { artifact: Artifact }) {
  const meta = ARTIFACT_TYPE_META[artifact.type];
  return (
    <div className="flex items-center gap-3 rounded-md border border-border bg-surface px-3.5 py-3 transition-colors hover:border-border-strong hover:bg-surface-hover">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-surface-hover text-fg-tertiary">
        <meta.icon className="size-[15px]" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-body-sm text-fg truncate">{artifact.title}</p>
        <p className="text-mono text-[11px] text-fg-tertiary">
          {meta.label} · {formatDate(artifact.uploadedAt)}
        </p>
      </div>
      <ProcessingStatusBadge status={artifact.processingStatus} />
    </div>
  );
}

export function ArtifactCard({ artifact, businessObjectName }: { artifact: Artifact; businessObjectName?: string }) {
  const meta = ARTIFACT_TYPE_META[artifact.type];
  // The backend embeds a minimal Business Object projection on every
  // Artifact DTO (see backend/src/modules/artifact/mapper.ts); the prop
  // remains as an override for callers that already know the name.
  const parentName = businessObjectName ?? artifact.businessObject?.title;

  return (
    <Link href={`/business-objects/${artifact.businessObjectId}`}>
      <div className="group flex h-full flex-col gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-hover">
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-9 items-center justify-center rounded-md bg-surface-hover text-fg-secondary">
            <meta.icon className="size-[17px]" strokeWidth={1.75} />
          </span>
          <ProcessingStatusBadge status={artifact.processingStatus} />
        </div>
        <div>
          <h3 className="text-body font-medium text-fg line-clamp-2">{artifact.title}</h3>
          {parentName && <p className="mt-1 text-caption">{parentName}</p>}
        </div>
        <div className="mt-auto flex items-center justify-between pt-2 border-t border-border text-caption">
          <span>{meta.label}</span>
          <span className="text-mono">{formatDate(artifact.uploadedAt)}</span>
        </div>
      </div>
    </Link>
  );
}
