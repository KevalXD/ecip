import { createHash } from "node:crypto";

/**
 * Versions the prompt/response-schema shape independently of the model.
 * Bump this if `prompt.ts`'s messages or response schema change in a way
 * that should invalidate previously-cached "already extracted" results —
 * it's part of the idempotency key (see computeIdempotencyKey).
 */
export const PROMPT_VERSION = "v1";

export function hashText(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

/**
 * `ExtractionRun.idempotencyKey` per the Tier 2 schema — identifies "this
 * exact logical extraction request" (same artifact content, same
 * provider, same model, same prompt version). Multiple `ExtractionRun`
 * rows may share this key across `attempt`s (see schema's
 * `@@unique([idempotencyKey, attempt])`); what actually prevents
 * redundant work is a separate structured lookup (see repository.ts),
 * not this key alone.
 */
export function computeIdempotencyKey(params: {
  artifactId: string;
  extractedTextHash: string;
  provider: string;
  model: string;
  promptVersion: string;
}): string {
  return hashText([params.artifactId, params.extractedTextHash, params.provider, params.model, params.promptVersion].join("|"));
}
