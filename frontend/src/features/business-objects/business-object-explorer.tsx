"use client";

import { useMemo, useState } from "react";
import { Boxes } from "lucide-react";
import { SearchInput } from "@/components/ui/search-input";
import { FilterSelect } from "@/components/ui/filter-select";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { StaggerGroup, StaggerChild } from "@/components/motion/stagger-group";
import { BusinessObjectCard } from "@/components/information/business-object-card";
import { getBusinessObjectTypeMeta, KNOWN_BUSINESS_OBJECT_TYPES } from "@/lib/meta";
import { useBusinessObjects } from "@/hooks/use-business-objects";
import type { BusinessObjectStatus } from "@/lib/types";

const STATUS_OPTIONS: { value: BusinessObjectStatus; label: string }[] = [
  { value: "DISCOVERED", label: "Discovered" },
  { value: "ACTIVE", label: "Active" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "ARCHIVED", label: "Archived" },
];

/**
 * Self-fetching: talks to `GET /business-objects` through `useBusinessObjects`
 * and owns its own loading/error/empty states, so the page shell stays a
 * thin Server Component. Search/status/type filtering happens client-side
 * over the fetched page — fine at current dataset sizes; move to
 * server-side `search`/`status`/`type` query params (already supported by
 * `businessObjectsApi.list`) once result sets grow past a page.
 */
export function BusinessObjectExplorer() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string>("ALL");
  const [status, setStatus] = useState<BusinessObjectStatus | "ALL">("ALL");

  const { businessObjects, isLoading, isReady, error, refetch } = useBusinessObjects({ limit: 100 });

  const availableTypes = useMemo(() => {
    const fromData = new Set(businessObjects.map((bo) => bo.type));
    KNOWN_BUSINESS_OBJECT_TYPES.forEach((t) => fromData.add(t));
    return Array.from(fromData).sort();
  }, [businessObjects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return businessObjects.filter((bo) => {
      if (type !== "ALL" && bo.type !== type) return false;
      if (status !== "ALL" && bo.status !== status) return false;
      if (q && !bo.title.toLowerCase().includes(q) && !bo.description?.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [businessObjects, query, type, status]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={query} onChange={setQuery} placeholder="Search business objects…" className="sm:max-w-[320px]" />
        <div className="flex gap-2">
          <FilterSelect label="Filter by type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="ALL">All types</option>
            {availableTypes.map((value) => (
              <option key={value} value={value}>
                {getBusinessObjectTypeMeta(value).label}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as BusinessObjectStatus | "ALL")}>
            <option value="ALL">All statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </FilterSelect>
        </div>
        {isReady && !error && (
          <span className="sm:ml-auto text-caption">
            {filtered.length} of {businessObjects.length}
          </span>
        )}
      </div>

      {isLoading && !isReady ? (
        <LoadingState label="Loading business objects…" />
      ) : error ? (
        <ErrorState title="Couldn't load business objects" error={error} onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title={businessObjects.length === 0 ? "No business objects yet" : "No matching business objects"}
          description={
            businessObjects.length === 0
              ? "Business objects created on the backend will appear here."
              : "Try a different search term or clear the active filters."
          }
        />
      ) : (
        <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((bo) => (
            <StaggerChild key={bo.id}>
              <BusinessObjectCard businessObject={bo} />
            </StaggerChild>
          ))}
        </StaggerGroup>
      )}
    </div>
  );
}
