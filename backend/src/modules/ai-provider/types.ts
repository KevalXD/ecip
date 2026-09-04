/**
 * Provider-agnostic types for the AI provider abstraction.
 *
 * Nothing in this file (or `provider.ts`) may import a provider SDK
 * (Gemini/OpenRouter/Ollama). Business logic built on top of `AIProvider`
 * should never need to know which provider is behind it.
 *
 * Deliberately operation-agnostic: there is no `extractEntities` or
 * `extractRelationships` method here. Those are business operations,
 * built later on top of `generateStructured`/`generateText` with a
 * specific prompt + JSON schema — the interface itself doesn't need to
 * change when a new operation (relationship extraction, summarization,
 * ...) is added. See `docs/10_Tier2_AI_Pipeline_Design.md` §D/§E.
 */

export type AIProviderId = "fake" | "gemini" | "openrouter" | "ollama";

export interface ProviderMessage {
  role: "system" | "user";
  content: string;
}

export interface TextGenerationRequest {
  messages: ProviderMessage[];
  maxOutputTokens?: number;
  temperature?: number;
}

export interface TextGenerationResponse {
  text: string;
}

/**
 * Minimal JSON Schema subset — deliberately not pulling in a JSON Schema
 * library dependency just for this. Providers that support native
 * structured/JSON-mode output (Gemini, most OpenAI-compatible APIs) pass
 * this straight through; providers that don't must fall back to
 * schema-in-prompt + parse-and-validate. Either way this is the caller's
 * contract, not a provider implementation detail.
 */
export type JsonSchema = Record<string, unknown>;

export interface StructuredGenerationRequest {
  messages: ProviderMessage[];
  /** Describes the shape of the eventual response's `data`. Not validated against `T` at the type level — see note in provider.ts. */
  responseSchema: JsonSchema;
  maxOutputTokens?: number;
  temperature?: number;
}

export interface StructuredGenerationResponse<T = unknown> {
  data: T;
}

export interface ProviderCallMeta {
  provider: AIProviderId;
  model: string;
  latencyMs: number;
  /** Present when the provider/SDK exposes one — useful for support requests and audit trails. */
  requestId?: string;
  /**
   * Raw provider response. Whether/how a caller persists this is a
   * business-logic decision (e.g. the Tier 2 gate's rule that
   * `ExtractionRun.rawResponse` is only populated for synthetic
   * artifacts) — the provider layer just makes it available.
   */
  raw?: unknown;
}
