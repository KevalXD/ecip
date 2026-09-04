import type { AIProviderId, StructuredGenerationRequest, StructuredGenerationResponse, TextGenerationRequest, TextGenerationResponse } from "./types.js";
import type { ProviderResult } from "./errors.js";

/**
 * The abstraction boundary. Business logic (future entity extraction,
 * relationship extraction, summarization services — none of which exist
 * yet, see Tier 2 Step 2 scope) must depend on this interface only,
 * never on `@google/genai`, an OpenRouter client, an Ollama client, or
 * any other provider SDK directly.
 *
 * Two methods, not one-per-operation:
 * - `generateText` for free-form output (e.g. a future summarization/brief
 *   operation that doesn't need strict structure).
 * - `generateStructured` for schema-constrained JSON output (e.g. future
 *   entity/relationship extraction).
 *
 * There is deliberately no `extractEntities`/`extractRelationships`
 * method — those are business operations that will be built on top of
 * `generateStructured` with a specific prompt + schema, in a service
 * that isn't part of this step. Keeping domain concepts out of this
 * interface means adding a new operation later never requires changing
 * this file or any provider implementation.
 */
export interface AIProvider {
  readonly id: AIProviderId;

  generateText(request: TextGenerationRequest): Promise<ProviderResult<TextGenerationResponse>>;

  /**
   * `T` is not validated against `responseSchema` at compile time — that
   * would require a schema library capable of deriving a TS type from a
   * `JsonSchema` value, which is more machinery than this step needs.
   * The future extraction service is responsible for runtime-validating
   * `data` against its own Zod schema before trusting it as `T`.
   */
  generateStructured<T>(request: StructuredGenerationRequest): Promise<ProviderResult<StructuredGenerationResponse<T>>>;
}
