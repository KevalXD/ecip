"use client";

import { useCallback, useState } from "react";

export interface UseApiMutationResult<TArgs extends unknown[], TResult> {
  mutate: (...args: TArgs) => Promise<TResult>;
  isLoading: boolean;
  error: unknown;
  reset: () => void;
}

/**
 * Generic wrapper around a single write call (`businessObjectsApi.create`,
 * `artifactsApi.update`, …) that tracks loading/error state. Not wired
 * into any screen yet — Forms are an explicit "Known Gap" per
 * FrontendDesignSystem.md §10 — but the read path (services + this hook)
 * is ready for the create/edit flows planned next session.
 */
export function useApiMutation<TArgs extends unknown[], TResult>(
  mutationFn: (...args: TArgs) => Promise<TResult>
): UseApiMutationResult<TArgs, TResult> {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const mutate = useCallback(
    async (...args: TArgs) => {
      setIsLoading(true);
      setError(null);
      try {
        return await mutationFn(...args);
      } catch (err) {
        setError(err);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [mutationFn]
  );

  const reset = useCallback(() => setError(null), []);

  return { mutate, isLoading, error, reset };
}
