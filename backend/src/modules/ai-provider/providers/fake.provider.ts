import { performance } from "node:perf_hooks";

import type { AIProviderId, StructuredGenerationRequest, StructuredGenerationResponse, TextGenerationRequest, TextGenerationResponse } from "../types.js";
import type { ProviderResult } from "../errors.js";
import type { AIProvider } from "../provider.js";

/**
 * Deterministic, zero-network implementation of `AIProvider`.
 *
 * This exists ONLY to verify the abstraction (Tier 2 Step 2 scope item:
 * "if a concrete implementation is absolutely required to verify the
 * abstraction, use a minimal deterministic/fake provider"). No service
 * in this codebase calls it for real business purposes — there is no
 * entity/relationship extraction service yet, and when one exists it
 * will be selected via `AI_PROVIDER`, same as any real provider. This
 * is what makes `AI_PROVIDER=fake` a safe default: the config layer is
 * exercisable end-to-end without requiring API keys or making a network
 * call.
 *
 * Do not add extraction-quality logic here (e.g. actually parsing
 * `responseSchema` and returning plausible-looking fake entities) — that
 * would blur the line between "verifying the plumbing works" and "faking
 * real functionality," which is exactly what this step's scope excludes.
 */
export class FakeAIProvider implements AIProvider {
  readonly id: AIProviderId = "fake";

  async generateText(request: TextGenerationRequest): Promise<ProviderResult<TextGenerationResponse>> {
    const start = performance.now();
    const lastUserMessage = [...request.messages].reverse().find((m) => m.role === "user");

    return {
      ok: true,
      data: { text: `[fake provider echo] ${lastUserMessage?.content ?? ""}`.trim() },
      meta: { provider: this.id, model: "fake-echo-1", latencyMs: performance.now() - start },
    };
  }

  async generateStructured<T>(request: StructuredGenerationRequest): Promise<ProviderResult<StructuredGenerationResponse<T>>> {
    const start = performance.now();

    return {
      ok: true,
      // Empty object cast to T — proves the response envelope round-trips
      // correctly through the interface; not a stand-in for real
      // extraction output shaped by request.responseSchema. (The schema
      // itself isn't interpreted here — a real provider would send it to
      // the model; the fake provider only needs to prove it received one.)
      data: { data: {} as T },
      meta: {
        provider: this.id,
        model: "fake-structured-1",
        latencyMs: performance.now() - start,
        raw: { receivedSchema: request.responseSchema },
      },
    };
  }
}
