"use client";

import { useCallback, useEffect, useState, type DependencyList } from "react";

export interface AsyncDataState<T> {
  data: T | null;
  error: unknown;
  isLoading: boolean;
  /** True once the first request (of the current dep set) has settled. */
  isReady: boolean;
  refetch: () => void;
}

interface InternalState<T> {
  /** Dep-set fingerprint the current `data`/`error` belong to. */
  key: string;
  data: T | null;
  error: unknown;
  isReady: boolean;
}

/**
 * Generic client-side data-fetching primitive: loading/error/data state,
 * request cancellation on unmount or dep change, and a `refetch` escape
 * hatch. Every resource hook (`useBusinessObjects`, `useArtifacts`, …) is
 * a thin wrapper around this so there's exactly one place that owns
 * fetch lifecycle/race-condition handling.
 *
 * `isLoading` is derived by comparing the current dep-set fingerprint
 * against the fingerprint the last-settled result belongs to, rather than
 * via a separate `setState(true)` at the top of the effect — this keeps
 * the previous page's data visible while a refetch is in flight instead
 * of flashing back to a loading state.
 */
export function useAsyncData<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: DependencyList
): AsyncDataState<T> {
  const [version, setVersion] = useState(0);
  const key = JSON.stringify([...deps, version]);

  const [state, setState] = useState<InternalState<T>>({ key: "", data: null, error: null, isReady: false });

  useEffect(() => {
    const controller = new AbortController();

    fetcher(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setState({ key, data: result, error: null, isReady: true });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setState({ key, data: null, error: err, isReady: true });
      });

    return () => controller.abort();
    // `fetcher` is intentionally excluded: callers pass a fresh closure
    // every render, and re-running on identity change would defeat the
    // dep-set fingerprint above. `key` (derived from `deps`) is the
    // actual re-fetch trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const refetch = useCallback(() => setVersion((v) => v + 1), []);

  return {
    data: state.data,
    error: state.error,
    isLoading: state.key !== key,
    isReady: state.isReady,
    refetch,
  };
}
