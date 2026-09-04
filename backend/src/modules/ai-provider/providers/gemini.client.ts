import { GoogleGenAI } from "@google/genai";

/**
 * The `@google/genai` import lives in exactly this one file. `GeminiProvider`
 * depends on `GeminiClientLike` (below), not on `GoogleGenAI` directly —
 * that's what lets a verification script substitute a fake client and
 * exercise `GeminiProvider`'s request-shaping/response-mapping/error-mapping
 * logic without ever touching the network or needing a real API key.
 */

export interface GeminiContentPart {
  text: string;
}

export interface GeminiContent {
  role: "user";
  parts: GeminiContentPart[];
}

export interface GeminiGenerateContentConfig {
  systemInstruction?: string;
  responseMimeType?: string;
  responseSchema?: unknown;
  maxOutputTokens?: number;
  temperature?: number;
}

export interface GeminiGenerateContentParams {
  model: string;
  contents: GeminiContent[];
  config?: GeminiGenerateContentConfig;
}

export interface GeminiGenerateContentResult {
  text: string;
}

export interface GeminiClientLike {
  generateContent(params: GeminiGenerateContentParams): Promise<GeminiGenerateContentResult>;
}

export function createGeminiClient(apiKey: string): GeminiClientLike {
  const ai = new GoogleGenAI({ apiKey });

  return {
    async generateContent(params) {
      const response = await ai.models.generateContent({
        model: params.model,
        contents: params.contents,
        config: params.config,
      });
      return { text: response.text ?? "" };
    },
  };
}
