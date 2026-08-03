"use client";

import { useMemo } from "react";
import { useAsyncData } from "./use-async-data";
import { artifactsApi, type ListArtifactsParams } from "@/lib/api/artifacts";
import type { PaginationMeta } from "@/lib/api/http-client";
import type { Artifact } from "@/lib/types";

export interface UseArtifactsResult {
  artifacts: Artifact[];
  pagination: PaginationMeta | null;
  error: unknown;
  isLoading: boolean;
  isReady: boolean;
  refetch: () => void;
}

/** List Artifacts, filtered/sorted server-side. See API.md §17. */
export function useArtifacts(params: ListArtifactsParams = {}): UseArtifactsResult {
  const key = useMemo(() => JSON.stringify(params), [params]);

  const { data, error, isLoading, isReady, refetch } = useAsyncData(
    (signal) => artifactsApi.list(params, { signal }),
    [key]
  );

  return {
    artifacts: data?.items ?? [],
    pagination: data?.pagination ?? null,
    error,
    isLoading,
    isReady,
    refetch,
  };
}

/** Fetch a single Artifact by id. Pass `undefined` to skip the request. */
export function useArtifact(id: string | undefined) {
  const { data, error, isLoading, isReady, refetch } = useAsyncData(
    (signal) => (id ? artifactsApi.get(id, { signal }) : Promise.resolve(null)),
    [id]
  );

  return { artifact: data, error, isLoading, isReady, refetch };
}
