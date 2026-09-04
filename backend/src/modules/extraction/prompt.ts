import type { StructuredGenerationRequest } from "../ai-provider/index.js";
import { ENTITY_KIND_VALUES } from "./constants.js";
import { PROMPT_VERSION } from "./idempotency.js";

export { PROMPT_VERSION };

/**
 * JSON Schema passed as `StructuredGenerationRequest.responseSchema`.
 * `AIProvider` treats this as an opaque `JsonSchema` (`Record<string,
 * unknown>`) — this shape is an extraction-domain concern, not a
 * provider concern, which is exactly why it lives here and not in
 * `modules/ai-provider`.
 */
export const EXTRACTION_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    entities: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string", description: "The entity's name exactly as it appears in the text." },
          kind: { type: "string", enum: ENTITY_KIND_VALUES },
          excerpt: { type: "string", description: "A short surrounding text span, if useful for context." },
          confidence: { type: "number", description: "Your certainty from 0 to 1 that this entity is correctly identified and typed." },
        },
        required: ["label", "kind", "confidence"],
      },
    },
  },
  required: ["entities"],
} as const;

export interface BuildExtractionRequestParams {
  artifactText: string;
  businessObjectTitle: string;
  businessObjectType: string;
}

export function buildExtractionRequest(params: BuildExtractionRequestParams): StructuredGenerationRequest {
  return {
    messages: [
      {
        role: "system",
        content: [
          "You extract structured entities from a single business document.",
          "Return only entities explicitly present in the text — never invent people, organizations, dates, or amounts that are not written there.",
          `Valid "kind" values are: ${ENTITY_KIND_VALUES.join(", ")}.`,
          "Use BUSINESS_OBJECT_REFERENCE only for organizations, projects, or clients that plausibly represent a separate business object ECIP tracks — not incidental name-drops.",
          "If the document contains no clear entities, return an empty entities array rather than guessing.",
        ].join(" "),
      },
      {
        role: "user",
        content: `This document is linked to the business object "${params.businessObjectTitle}" (type: ${params.businessObjectType}).\n\nDocument text:\n"""\n${params.artifactText}\n"""`,
      },
    ],
    responseSchema: EXTRACTION_RESPONSE_SCHEMA,
    maxOutputTokens: 2048,
    temperature: 0.1,
  };
}
