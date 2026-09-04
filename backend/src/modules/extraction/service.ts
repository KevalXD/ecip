import { performance } from "node:perf_hooks";

import logger from "../../config/logger.js";
import AppError from "../../utils/AppError.js";
import { AIProvider as AIProviderEnum, EntityKind } from "../../generated/prisma/client.js";
import type { AIProvider as AIProviderInterface, AIProviderId } from "../ai-provider/index.js";
import { getAIProvider } from "../ai-provider/index.js";
import { ArtifactRepository } from "../artifact/repository.js";
import { ExtractionRepository } from "./repository.js";
import { buildExtractionRequest, PROMPT_VERSION } from "./prompt.js";
import { rawExtractionOutputSchema } from "./schema.js";
import { computeIdempotencyKey, hashText } from "./idempotency.js";
import type { ExtractionOutcome } from "./types.js";

const ENTITY = "Extraction";

/**
 * The Tier 2 Prisma `AIProvider` enum (GEMINI | OPENROUTER | OLLAMA) has
 * no "FAKE" value — by design, a fake/test result should never be
 * recorded as real extraction provenance in the database. This is the
 * one deliberate boundary between "providers you can select" and
 * "providers whose output you can persist."
 */
function toPersistableProviderEnum(id: AIProviderId): AIProviderEnum {
  switch (id) {
    case "gemini":
      return AIProviderEnum.GEMINI;
    case "openrouter":
      return AIProviderEnum.OPENROUTER;
    case "ollama":
      return AIProviderEnum.OLLAMA;
    case "fake":
      throw AppError.badRequest(
        "AI_PROVIDER=fake cannot be used to persist extraction results — it has no real-provider representation in the database. Configure AI_PROVIDER=gemini (or another real provider) to run extraction."
      );
  }
}

export class ExtractionService {
  constructor(
    private readonly artifactRepository = new ArtifactRepository(),
    private readonly extractionRepository = new ExtractionRepository(),
    private readonly provider: AIProviderInterface = getAIProvider()
  ) {}

  async runForArtifact(artifactId: string, requestId?: string): Promise<ExtractionOutcome> {
    const start = performance.now();

    // 1. Obtain Artifact.
    const artifact = await this.artifactRepository.findArtifactById(artifactId);
    if (!artifact) {
      throw AppError.notFound(`Artifact with id "${artifactId}" was not found`);
    }

    // 2. Verify usable extractedText exists.
    const text = artifact.extractedText?.trim();
    if (!text) {
      throw AppError.badRequest(`Artifact "${artifactId}" has no extractedText to run extraction on.`);
    }

    // Hard gate, not convention: Tier 2 extraction is currently
    // restricted to synthetic/public test data only (the architecture
    // gate that approved this pipeline required it explicitly, and it
    // sidesteps the free-tier-provider data-handling question raised in
    // docs/10_Tier2_AI_Pipeline_Design.md §5 by construction — nothing
    // non-synthetic can reach a provider call at all while this is in
    // place). Lifting this for real documents is a deliberate future
    // decision, not something to relax quietly here.
    if (!artifact.isSynthetic) {
      throw AppError.badRequest(
        `Artifact "${artifactId}" is not marked isSynthetic. Tier 2 extraction is currently restricted to synthetic/public test data only — set isSynthetic: true only for artifacts known to contain no real business data.`
      );
    }

    const providerEnum = toPersistableProviderEnum(this.provider.id);
    const extractedTextHash = hashText(text);

    // Idempotency pre-check — see repository.ts's note on why this is a
    // structured lookup rather than an exact idempotencyKey match.
    const existingSucceeded = await this.extractionRepository.findSucceededRun({
      artifactId,
      extractedTextHash,
      provider: providerEnum,
      promptVersion: PROMPT_VERSION,
    });

    if (existingSucceeded) {
      logger.operation({
        requestId,
        entity: ENTITY,
        operation: "runForArtifact",
        durationMs: performance.now() - start,
        meta: { artifactId, skipped: true, extractionRunId: existingSucceeded.id },
      });

      return {
        status: "skipped",
        artifactId,
        extractionRunId: existingSucceeded.id,
        mentionsCreated: 0,
        entitiesCreated: 0,
        entitiesMatched: 0,
      };
    }

    const attempt =
      (await this.extractionRepository.countRuns({
        artifactId,
        extractedTextHash,
        provider: providerEnum,
        promptVersion: PROMPT_VERSION,
      })) + 1;

    // 3. Construct the extraction request.
    const request = buildExtractionRequest({
      artifactText: text,
      businessObjectTitle: artifact.businessObject?.title ?? "Unknown business object",
      businessObjectType: "unspecified",
    });

    // 4. Call AIProvider.generateStructured<T>() — never a provider SDK directly.
    const result = await this.provider.generateStructured<unknown>(request);

    if (!result.ok) {
      // Provider-level failure (auth/rate-limit/timeout/invalid JSON —
      // already classified by the provider layer, see modules/ai-provider).
      // `model` is unknown here since AIProvider only reveals it in a
      // successful call's meta — falls back to the provider id.
      const failedRun = await this.extractionRepository.createFailedRun({
        artifactId,
        provider: providerEnum,
        model: this.provider.id,
        promptVersion: PROMPT_VERSION,
        extractedTextHash,
        idempotencyKey: computeIdempotencyKey({
          artifactId,
          extractedTextHash,
          provider: this.provider.id,
          model: this.provider.id,
          promptVersion: PROMPT_VERSION,
        }),
        attempt,
        errorMessage: result.error.message,
      });

      logger.warn(`${ENTITY}.runForArtifact provider failure`, {
        requestId,
        artifactId,
        extractionRunId: failedRun.id,
        kind: result.error.kind,
      });

      return {
        status: "failed",
        artifactId,
        extractionRunId: failedRun.id,
        mentionsCreated: 0,
        entitiesCreated: 0,
        entitiesMatched: 0,
        error: { kind: result.error.kind, message: result.error.message },
      };
    }

    // 5. Validate the returned structure — do not trust valid JSON alone.
    const parsed = rawExtractionOutputSchema.safeParse(result.data.data);

    if (!parsed.success) {
      const issueSummary = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ");

      const failedRun = await this.extractionRepository.createFailedRun({
        artifactId,
        provider: providerEnum,
        model: result.meta.model,
        promptVersion: PROMPT_VERSION,
        extractedTextHash,
        idempotencyKey: computeIdempotencyKey({
          artifactId,
          extractedTextHash,
          provider: this.provider.id,
          model: result.meta.model,
          promptVersion: PROMPT_VERSION,
        }),
        attempt,
        errorMessage: `Extraction output did not match the expected shape: ${issueSummary}`,
      });

      logger.warn(`${ENTITY}.runForArtifact invalid extraction shape`, {
        requestId,
        artifactId,
        extractionRunId: failedRun.id,
      });

      return {
        status: "failed",
        artifactId,
        extractionRunId: failedRun.id,
        mentionsCreated: 0,
        entitiesCreated: 0,
        entitiesMatched: 0,
        error: { kind: "INVALID_RESPONSE", message: "Extraction output did not match the expected shape." },
      };
    }

    // 6/7. Normalize (trimming happens in the repository at persist time)
    // and persist Entity/EntityMention atomically.
    const idempotencyKey = computeIdempotencyKey({
      artifactId,
      extractedTextHash,
      provider: this.provider.id,
      model: result.meta.model,
      promptVersion: PROMPT_VERSION,
    });

    let persisted;
    try {
      persisted = await this.extractionRepository.persistSuccess({
        artifactId,
        businessObjectId: artifact.businessObjectId,
        provider: providerEnum,
        model: result.meta.model,
        promptVersion: PROMPT_VERSION,
        extractedTextHash,
        idempotencyKey,
        attempt,
        rawResponse: result.meta.raw,
        candidates: parsed.data.entities.map((entity) => ({
          label: entity.label,
          kind: entity.kind as EntityKind,
          excerpt: entity.excerpt,
          confidence: entity.confidence,
        })),
      });
    } catch (persistError) {
      // Database persistence failure: the transaction rolled back, so
      // nothing was partially written (no ExtractionRun row exists for
      // this attempt at all) — that satisfies "no partially persisted
      // extraction result" without needing a separate cleanup step.
      logger.error(`${ENTITY}.runForArtifact persistence failure`, persistError, { requestId, artifactId });
      throw AppError.internal("Failed to persist extraction results.");
    }

    // 8. Return a deterministic result describing what was extracted/persisted.
    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "runForArtifact",
      durationMs: performance.now() - start,
      meta: { artifactId, ...persisted },
    });

    return {
      status: "created",
      artifactId,
      extractionRunId: persisted.extractionRunId,
      mentionsCreated: persisted.mentionsCreated,
      entitiesCreated: persisted.entitiesCreated,
      entitiesMatched: persisted.entitiesMatched,
    };
  }
}
