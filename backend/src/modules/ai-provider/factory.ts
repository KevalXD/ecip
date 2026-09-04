import env from "../../config/env.js";
import type { AIProvider } from "./provider.js";
import { ProviderError } from "./errors.js";
import { FakeAIProvider } from "./providers/fake.provider.js";
import { GeminiProvider } from "./providers/gemini.provider.js";

/**
 * The single place in the codebase that maps `AI_PROVIDER` to a concrete
 * `AIProvider`. Everything else (this step and future steps) depends on
 * the interface and calls `getAIProvider()` — nothing else should
 * `new FakeAIProvider()` or `new GeminiProvider()` directly.
 *
 * OpenRouter/Ollama are recognized, validated config *values*
 * (env.AI_PROVIDER is a closed enum — see config/env.ts) but have no
 * implementation yet (out of scope for Tier 2 Step 3, which is Gemini
 * only). Selecting one fails loudly and specifically at resolution time
 * rather than silently falling back to another provider.
 */
let cachedProvider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (cachedProvider) return cachedProvider;

  switch (env.AI_PROVIDER) {
    case "fake":
      cachedProvider = new FakeAIProvider();
      return cachedProvider;

    case "gemini":
      // Throws ProviderError{kind:"AUTH"} here if GEMINI_API_KEY isn't
      // set — intentionally not caught, so a misconfigured environment
      // fails at resolution time rather than on the first real call.
      cachedProvider = new GeminiProvider();
      return cachedProvider;

    case "openrouter":
    case "ollama":
      throw new ProviderError(
        `AI_PROVIDER=${env.AI_PROVIDER} is a recognized provider but is not implemented yet (Tier 2 Step 3 scope is Gemini only).`,
        "NOT_IMPLEMENTED",
        env.AI_PROVIDER
      );

    default: {
      const exhaustiveCheck: never = env.AI_PROVIDER;
      throw new Error(`Unhandled AI_PROVIDER value: ${String(exhaustiveCheck)}`);
    }
  }
}

/** Test/dev-only escape hatch for re-resolving after changing env at runtime. Not called by application code. */
export function resetAIProviderCache(): void {
  cachedProvider = null;
}
