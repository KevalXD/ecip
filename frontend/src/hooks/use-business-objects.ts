"use client";

import { useMemo } from "react";
import { useAsyncData } from "./use-async-data";
import { businessObjectsApi, type ListBusinessObjectsParams } from "@/lib/api/business-objects";
import type { PaginationMeta } from "@/lib/api/http-client";
import type { BusinessObject } from "@/lib/types";

export interface UseBusinessObjectsResult {
  businessObjects: BusinessObject[];
  pagination: PaginationMeta | null;
  error: unknown;
  isLoading: boolean;
  isReady: boolean;
  refetch: () => void;
}

/** List Business Objects, filtered/sorted server-side. See API.md §16. */
export function useBusinessObjects(params: ListBusinessObjectsParams = {}): UseBusinessObjectsResult {
  const key = useMemo(() => JSON.stringify(params), [params]);

  const { data, error, isLoading, isReady, refetch } = useAsyncData(
    (signal) => businessObjectsApi.list(params, { signal }),
    [key]
  );

  return {
    businessObjects: data?.items ?? [],
    pagination: data?.pagination ?? null,
    error,
    isLoading,
    isReady,
    refetch,
  };
}

/** Fetch a single Business Object by id. Pass `undefined` to skip the request. */
export function useBusinessObject(id: string | undefined) {
  const { data, error, isLoading, isReady, refetch } = useAsyncData(
    (signal) => (id ? businessObjectsApi.get(id, { signal }) : Promise.resolve(null)),
    [id]
  );

  return { businessObject: data, error, isLoading, isReady, refetch };
}
