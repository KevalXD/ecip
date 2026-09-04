import type { AIProviderId, ProviderCallMeta } from "./types.js";

/**
 * Genuinely necessary (per Tier 2 Step 2 scope item 3): callers need to
 * branch on *why* a provider call failed — a 429 needs backoff, an
 * INVALID_RESPONSE needs a different retry (same request, doesn't need
 * to wait), an AUTH failure needs a human, not a retry loop. A provider
 * SDK's raw thrown errors don't give us that distinction consistently
 * across providers, so this is the normalization point.
 */
export type ProviderErrorKind =
  | "AUTH" // missing/invalid credentials
  | "RATE_LIMITED" // 429-equivalent
  | "TIMEOUT"
  | "INVALID_RESPONSE" // provider returned something that didn't parse/validate
  | "UNAVAILABLE" // network/provider outage
  | "NOT_IMPLEMENTED" // provider selected but not built yet (this step's scope)
  | "UNKNOWN";

export class ProviderError extends Error {
  readonly kind: ProviderErrorKind;
  readonly provider: AIProviderId;
  /** Present for RATE_LIMITED when the provider tells us how long to wait. */
  readonly retryAfterMs?: number;
  override readonly cause?: unknown;

  constructor(
    message: string,
    kind: ProviderErrorKind,
    provider: AIProviderId,
    options?: { retryAfterMs?: number; cause?: unknown }
  ) {
    super(message);
    this.name = "ProviderError";
    this.kind = kind;
    this.provider = provider;
    this.retryAfterMs = options?.retryAfterMs;
    this.cause = options?.cause;
  }
}

export function isProviderError(error: unknown): error is ProviderError {
  return error instanceof ProviderError;
}

/**
 * Every `AIProvider` method returns this instead of throwing on the
 * "expected failure" path (rate limits, bad output, etc. are routine
 * for an LLM call, not exceptional). Unexpected failures (bugs, truly
 * unhandled cases) may still throw — callers aren't required to
 * exhaustively catch, only to check `.ok` for the cases the provider
 * itself recognized.
 */
export type ProviderResult<T> = { ok: true; data: T; meta: ProviderCallMeta } | { ok: false; error: ProviderError };
