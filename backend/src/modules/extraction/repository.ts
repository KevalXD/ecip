import prisma from "../../config/prisma.js";
import { AIProvider as AIProviderEnum, Entity, EntityKind, EntityMention, EntityResolutionMethod, ExtractionRun, Prisma } from "../../generated/prisma/client.js";

/**
 * NOTE on the two `AIProvider`s in this file's neighborhood: the Prisma
 * schema's `AIProvider` enum (GEMINI | OPENROUTER | OLLAMA — imported
 * here, aliased to avoid colliding with the unrelated TypeScript
 * `AIProvider` interface in modules/ai-provider/provider.ts) is
 * deliberately narrower than `AIProviderId` (which also has "fake").
 * "fake" has no row representation here by design — see
 * service.ts's toPersistableProviderEnum().
 */

export interface FindSucceededRunParams {
  artifactId: string;
  extractedTextHash: string;
  provider: AIProviderEnum;
  promptVersion: string;
}

export interface CountRunsParams extends FindSucceededRunParams {}

export interface CreateFailedRunParams {
  artifactId: string;
  provider: AIProviderEnum;
  model: string;
  promptVersion: string;
  extractedTextHash: string;
  idempotencyKey: string;
  attempt: number;
  errorMessage: string;
}

export interface PersistSuccessParams {
  artifactId: string;
  businessObjectId: string;
  provider: AIProviderEnum;
  model: string;
  promptVersion: string;
  extractedTextHash: string;
  idempotencyKey: string;
  attempt: number;
  rawResponse: unknown;
  candidates: Array<{ label: string; kind: EntityKind; excerpt?: string; confidence: number }>;
}

export interface PersistSuccessResult {
  extractionRunId: string;
  mentionsCreated: number;
  entitiesCreated: number;
  entitiesMatched: number;
}

export type EntityWithMentions = Entity & { mentions: EntityMention[] };

export class ExtractionRepository {
  /**
   * The idempotency pre-check. Deliberately does NOT match on the exact
   * `idempotencyKey` hash — that would require knowing the model string
   * before ever calling the provider, which `AIProvider` doesn't expose
   * ahead of a call (see service.ts note). This structured lookup
   * achieves the same practical goal ("don't redo a successful
   * extraction of unchanged content") without needing that.
   */
  async findSucceededRun(params: FindSucceededRunParams): Promise<ExtractionRun | null> {
    return prisma.extractionRun.findFirst({
      where: {
        artifactId: params.artifactId,
        extractedTextHash: params.extractedTextHash,
        provider: params.provider,
        promptVersion: params.promptVersion,
        status: "SUCCEEDED",
      },
      orderBy: { attempt: "desc" },
    });
  }

  async countRuns(params: CountRunsParams): Promise<number> {
    return prisma.extractionRun.count({
      where: {
        artifactId: params.artifactId,
        extractedTextHash: params.extractedTextHash,
        provider: params.provider,
        promptVersion: params.promptVersion,
      },
    });
  }

  /** Single-row write — a failed provider call or invalid-shape result never touches EntityMention/Entity, so no transaction is needed here. */
  async createFailedRun(params: CreateFailedRunParams): Promise<ExtractionRun> {
    return prisma.extractionRun.create({
      data: {
        artifactId: params.artifactId,
        provider: params.provider,
        model: params.model,
        promptVersion: params.promptVersion,
        extractedTextHash: params.extractedTextHash,
        idempotencyKey: params.idempotencyKey,
        attempt: params.attempt,
        status: "FAILED",
        errorMessage: params.errorMessage,
        completedAt: new Date(),
      },
    });
  }

  /**
   * Atomic: creates the ExtractionRun (status SUCCEEDED) and, for every
   * candidate, resolves it to a canonical Entity (exact-match,
   * BusinessObject-scoped — the `(businessObjectId, canonicalLabel,
   * kind)` unique constraint from the Tier 2 schema) and writes one
   * EntityMention. Either all of this lands or none of it does —
   * "Prefer atomic persistence" from the Step 4 instructions.
   */
  async persistSuccess(params: PersistSuccessParams): Promise<PersistSuccessResult> {
    return prisma.$transaction(async (tx) => {
      const run = await tx.extractionRun.create({
        data: {
          artifactId: params.artifactId,
          provider: params.provider,
          model: params.model,
          promptVersion: params.promptVersion,
          extractedTextHash: params.extractedTextHash,
          idempotencyKey: params.idempotencyKey,
          attempt: params.attempt,
          status: "SUCCEEDED",
          rawResponse: params.rawResponse as Prisma.InputJsonValue,
          completedAt: new Date(),
        },
      });

      let entitiesCreated = 0;
      let entitiesMatched = 0;

      for (const candidate of params.candidates) {
        const normalizedLabel = candidate.label.trim();

        const existingEntity = await tx.entity.findUnique({
          where: {
            businessObjectId_canonicalLabel_kind: {
              businessObjectId: params.businessObjectId,
              canonicalLabel: normalizedLabel,
              kind: candidate.kind,
            },
          },
        });

        const entity =
          existingEntity ??
          (await tx.entity.create({
            data: {
              businessObjectId: params.businessObjectId,
              canonicalLabel: normalizedLabel,
              kind: candidate.kind,
            },
          }));

        if (existingEntity) entitiesMatched += 1;
        else entitiesCreated += 1;

        await tx.entityMention.create({
          data: {
            entityId: entity.id,
            extractionRunId: run.id,
            artifactId: params.artifactId,
            rawLabel: candidate.label,
            kind: candidate.kind,
            excerpt: candidate.excerpt,
            confidence: candidate.confidence,
            resolutionMethod: EntityResolutionMethod.EXACT_MATCH,
            resolvedAt: new Date(),
          },
        });
      }

      return {
        extractionRunId: run.id,
        mentionsCreated: params.candidates.length,
        entitiesCreated,
        entitiesMatched,
      };
    });
  }

  /**
   * Read-side query for Step 5's entities panel. Straight `findMany` —
   * no aggregation here (mention counts / average confidence are
   * computed in mapper.ts from the included `mentions`), so this stays
   * a plain data-access method consistent with every other method in
   * this class rather than growing DTO-shaping concerns.
   */
  async findEntitiesByBusinessObjectId(businessObjectId: string): Promise<EntityWithMentions[]> {
    return prisma.entity.findMany({
      where: { businessObjectId },
      include: {
        mentions: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    });
  }
}
