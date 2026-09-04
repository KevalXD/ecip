import { ProviderError, type ProviderErrorKind } from "../errors.js";

/**
 * `@google/genai` throws an `ApiError` (extends `Error`) with `.status`
 * (HTTP code) for API-level failures. This is a structural check rather
 * than an `instanceof ApiError` check so this function stays testable
 * with plain fabricated objects (see scripts/verify-gemini-provider.ts) —
 * no need to construct a real SDK error to test the mapping.
 */
interface GeminiSdkErrorShape {
  message?: string;
  status?: number;
}

function looksLikeGeminiSdkError(error: unknown): error is GeminiSdkErrorShape {
  return typeof error === "object" && error !== null && ("status" in error || "message" in error);
}

export function mapGeminiError(error: unknown): ProviderError {
  if (error instanceof ProviderError) return error;

  if (error instanceof Error && error.name === "AbortError") {
    return new ProviderError("Gemini request timed out.", "TIMEOUT", "gemini", { cause: error });
  }

  if (looksLikeGeminiSdkError(error)) {
    const status = error.status;
    const message = error.message ?? "Gemini request failed.";

    let kind: ProviderErrorKind = "UNKNOWN";
    if (status === 401 || status === 403) kind = "AUTH";
    else if (status === 429) kind = "RATE_LIMITED";
    else if (status !== undefined && status >= 500) kind = "UNAVAILABLE";

    return new ProviderError(message, kind, "gemini", { cause: error });
  }

  return new ProviderError(
    error instanceof Error ? error.message : "Unknown Gemini provider error.",
    "UNKNOWN",
    "gemini",
    { cause: error }
  );
}
