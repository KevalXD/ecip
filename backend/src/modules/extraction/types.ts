export type ExtractionOutcomeStatus = "created" | "skipped" | "failed";

export interface ExtractionOutcome {
  status: ExtractionOutcomeStatus;
  artifactId: string;
  /** Null only if status === "failed" before any ExtractionRun row could be written (e.g. provider misconfigured at the fake-provider guard). */
  extractionRunId: string | null;
  mentionsCreated: number;
  entitiesCreated: number;
  entitiesMatched: number;
  /**
   * Present when status === "failed". Deliberately narrow — never
   * includes the raw prompt, artifact text, or any provider credential,
   * only the error's classification and message (which ProviderError
   * itself already keeps free of secrets — see modules/ai-provider).
   */
  error?: { kind: string; message: string };
}

/**
 * Read-side DTOs for surfacing already-persisted Entity/EntityMention
 * records (Step 5 — "make Step 4's extraction output visible"). No new
 * business logic here: this is a projection of exactly what
 * `persistSuccess()` already writes in repository.ts.
 */
export interface EntityMentionDTO {
  id: string;
  rawLabel: string;
  excerpt: string | null;
  confidence: number;
  artifactId: string;
  createdAt: string;
}

export interface EntityDTO {
  id: string;
  businessObjectId: string;
  canonicalLabel: string;
  kind: string;
  /** Set only when kind = BUSINESS_OBJECT_REFERENCE and resolution matched an existing BusinessObject (schema.prisma) — null for every other kind today, since relationship inference (Step 5 candidate, not this one) is what would populate it. */
  matchedBusinessObjectId: string | null;
  mentionCount: number;
  /** Mean of this entity's mentions' confidence scores, rounded to 2dp. 0 if somehow no mentions exist (shouldn't happen given persistSuccess always creates one mention per entity touch, but kept defensive). */
  averageConfidence: number;
  createdAt: string;
  mentions: EntityMentionDTO[];
}
