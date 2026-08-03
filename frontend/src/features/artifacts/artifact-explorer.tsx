"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List, FileStack } from "lucide-react";
import { SearchInput } from "@/components/ui/search-input";
import { FilterSelect } from "@/components/ui/filter-select";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { StaggerGroup, StaggerChild } from "@/components/motion/stagger-group";
import { ArtifactCard, ArtifactRow } from "@/components/information/artifact-cards";
import { ARTIFACT_TYPE_META } from "@/lib/meta";
import { useArtifacts } from "@/hooks/use-artifacts";
import { cn } from "@/lib/utils";
import type { ArtifactType, ProcessingStatus } from "@/lib/types";

type ViewMode = "grid" | "list";

const PROCESSING_STATUS_OPTIONS: { value: ProcessingStatus; label: string }[] = [
  { value: "UPLOADED", label: "Uploaded" },
  { value: "QUEUED", label: "Queued" },
  { value: "PROCESSING", label: "Processing" },
  { value: "PROCESSED", label: "Processed" },
  { value: "FAILED", label: "Failed" },
];

/**
 * Self-fetching: talks to `GET /artifacts` through `useArtifacts` and owns
 * its own loading/error/empty states. Each Artifact DTO already embeds
 * its parent Business Object's title (see backend mapper), so no separate
 * lookup fetch is needed to label cards.
 */
export function ArtifactExplorer() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<ArtifactType | "ALL">("ALL");
  const [status, setStatus] = useState<ProcessingStatus | "ALL">("ALL");
  const [view, setView] = useState<ViewMode>("grid");

  const { artifacts, isLoading, isReady, error, refetch } = useArtifacts({ limit: 100 });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return artifacts.filter((a) => {
      if (type !== "ALL" && a.type !== type) return false;
      if (status !== "ALL" && a.processingStatus !== status) return false;
      if (q && !a.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [artifacts, query, type, status]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={query} onChange={setQuery} placeholder="Search artifacts…" className="sm:max-w-[320px]" />
        <div className="flex gap-2">
          <FilterSelect label="Filter by type" value={type} onChange={(e) => setType(e.target.value as ArtifactType | "ALL")}>
            <option value="ALL">All types</option>
            {Object.entries(ARTIFACT_TYPE_META).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as ProcessingStatus | "ALL")}>
            <option value="ALL">All statuses</option>
            {PROCESSING_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </FilterSelect>
        </div>

        <div className="flex items-center gap-3 sm:ml-auto">
          {isReady && !error && (
            <span className="text-caption">
              {filtered.length} of {artifacts.length}
            </span>
          )}
          <div className="inline-flex rounded-md border border-border bg-surface p-0.5">
            <button
              onClick={() => setView("grid")}
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              className={cn("flex size-7 items-center justify-center rounded-[5px]", view === "grid" ? "bg-surface-hover text-fg" : "text-fg-tertiary")}
            >
              <LayoutGrid className="size-3.5" strokeWidth={1.75} />
            </button>
            <button
              onClick={() => setView("list")}
              aria-label="List view"
              aria-pressed={view === "list"}
              className={cn("flex size-7 items-center justify-center rounded-[5px]", view === "list" ? "bg-surface-hover text-fg" : "text-fg-tertiary")}
            >
              <List className="size-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>

      {isLoading && !isReady ? (
        <LoadingState label="Loading artifacts…" />
      ) : error ? (
        <ErrorState title="Couldn't load artifacts" error={error} onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileStack}
          title={artifacts.length === 0 ? "No artifacts yet" : "No matching artifacts"}
          description={
            artifacts.length === 0
              ? "Artifacts ingested into the platform will appear here."
              : "Try a different search term or clear the active filters."
          }
        />
      ) : view === "grid" ? (
        <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((artifact) => (
            <StaggerChild key={artifact.id}>
              <ArtifactCard artifact={artifact} />
            </StaggerChild>
          ))}
        </StaggerGroup>
      ) : (
        <StaggerGroup className="flex flex-col gap-2">
          {filtered.map((artifact) => (
            <StaggerChild key={artifact.id}>
              <ArtifactRow artifact={artifact} />
            </StaggerChild>
          ))}
        </StaggerGroup>
      )}
    </div>
  );
}
