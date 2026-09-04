import { performance } from "node:perf_hooks";

import env from "../../../config/env.js";
import type { AIProvider } from "../provider.js";
import { ProviderError, type ProviderResult } from "../errors.js";
import type {
  AIProviderId,
  ProviderMessage,
  StructuredGenerationRequest,
  StructuredGenerationResponse,
  TextGenerationRequest,
  TextGenerationResponse,
} from "../types.js";
import { createGeminiClient, type GeminiClientLike, type GeminiContent } from "./gemini.client.js";
import { mapGeminiError } from "./gemini.errors.js";

export interface GeminiProviderOptions {
  /** Defaults to env.GEMINI_API_KEY. Explicit override exists for testing, not for application code. */
  apiKey?: string;
  /** Defaults to env.GEMINI_MODEL — see config/env.ts. Never hard-code a model name at a call site instead of using this. */
  model?: string;
  /** Test-only seam — substitutes the real SDK-backed client with a fake one. Application code never sets this. */
  client?: GeminiClientLike;
}

/**
 * `AIProvider.generateText`/`generateStructured` only carry "system" and
 * "user" roles (single-turn, no chat history — see types.ts). Gemini
 * models system instructions separately from turn content, so system
 * messages are joined into `config.systemInstruction` rather than
 * appearing in `contents`.
 */
function toGeminiContents(messages: ProviderMessage[]): { systemInstruction?: string; contents: GeminiContent[] } {
  const systemInstruction =
    messages
      .filter((m) => m.role === "system")
      .map((m) => m.content)
      .join("\n\n") || undefined;

  const contents: GeminiContent[] = messages
    .filter((m) => m.role === "user")
    .map((m) => ({ role: "user" as const, parts: [{ text: m.content }] }));

  return { systemInstruction, contents };
}

export class GeminiProvider implements AIProvider {
  readonly id: AIProviderId = "gemini";
  private readonly model: string;
  private readonly client: GeminiClientLike;

  constructor(options: GeminiProviderOptions = {}) {
    const apiKey = options.apiKey ?? env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new ProviderError(
        "GEMINI_API_KEY is not set. Set it in your environment (see .env.example) before selecting AI_PROVIDER=gemini.",
        "AUTH",
        "gemini"
      );
    }

    this.model = options.model ?? env.GEMINI_MODEL;
    this.client = options.client ?? createGeminiClient(apiKey);
  }

  async generateText(request: TextGenerationRequest): Promise<ProviderResult<TextGenerationResponse>> {
    const start = performance.now();
    const { systemInstruction, contents } = toGeminiContents(request.messages);

    try {
      const result = await this.client.generateContent({
        model: this.model,
        contents,
        config: {
          systemInstruction,
          maxOutputTokens: request.maxOutputTokens,
          temperature: request.temperature,
        },
      });

      return {
        ok: true,
        data: { text: result.text },
        meta: { provider: this.id, model: this.model, latencyMs: performance.now() - start, raw: result },
      };
    } catch (error) {
      return { ok: false, error: mapGeminiError(error) };
    }
  }

  async generateStructured<T>(request: StructuredGenerationRequest): Promise<ProviderResult<StructuredGenerationResponse<T>>> {
    const start = performance.now();
    const { systemInstruction, contents } = toGeminiContents(request.messages);

    let result;
    try {
      result = await this.client.generateContent({
        model: this.model,
        contents,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: request.responseSchema,
          maxOutputTokens: request.maxOutputTokens,
          temperature: request.temperature,
        },
      });
    } catch (error) {
      return { ok: false, error: mapGeminiError(error) };
    }

    let parsed: T;
    try {
      parsed = JSON.parse(result.text) as T;
    } catch (parseError) {
      return {
        ok: false,
        error: new ProviderError(
          `Gemini returned a response that was not valid JSON: ${(parseError as Error).message}`,
          "INVALID_RESPONSE",
          this.id,
          { cause: parseError }
        ),
      };
    }

    return {
      ok: true,
      data: { data: parsed },
      meta: { provider: this.id, model: this.model, latencyMs: performance.now() - start, raw: result },
    };
  }
}
