import { performance } from "node:perf_hooks";

import logger from "../../config/logger.js";
import AppError from "../../utils/AppError.js";
import { BusinessObjectRepository } from "../business-object/repository.js";
import { EntityMapper } from "./mapper.js";
import { ExtractionRepository } from "./repository.js";
import type { EntityDTO } from "./types.js";

const ENTITY = "EntityQuery";

/**
 * Deliberately its own service, NOT a method on `ExtractionService`.
 *
 * `ExtractionService`'s constructor default-parameter calls
 * `getAIProvider()` (see service.ts / ai-provider/factory.ts), which
 * *eagerly* constructs a `GeminiProvider` and throws `ProviderError{kind:
 * "AUTH"}` immediately if `AI_PROVIDER=gemini` and `GEMINI_API_KEY` isn't
 * set. That's the correct, intentional behavior for the extraction
 * *write* path (fail loudly at resolution time, per factory.ts's own
 * comment) — but every controller in this codebase instantiates its
 * service once at module load time (`const service = new XService()`),
 * so reusing `ExtractionService` here would mean listing
 * already-persisted entities — a pure read with no AI-provider
 * involvement at all — could crash the server at startup in an
 * environment where the key just isn't configured yet. That's a
 * dependency the read path has no business having.
 *
 * This class depends only on `BusinessObjectRepository` (existence
 * check → 404) and `ExtractionRepository` (the actual query) — nothing
 * from `modules/ai-provider`.
 */
export class EntityQueryService {
  constructor(
    private readonly businessObjectRepository = new BusinessObjectRepository(),
    private readonly extractionRepository = new ExtractionRepository()
  ) {}

  async listForBusinessObject(businessObjectId: string, requestId?: string): Promise<EntityDTO[]> {
    const start = performance.now();

    const businessObject = await this.businessObjectRepository.findBusinessObjectById(businessObjectId);
    if (!businessObject) {
      throw AppError.notFound(`BusinessObject with id "${businessObjectId}" was not found`);
    }

    const entities = await this.extractionRepository.findEntitiesByBusinessObjectId(businessObjectId);

    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "listForBusinessObject",
      durationMs: performance.now() - start,
      meta: { businessObjectId, count: entities.length },
    });

    return EntityMapper.toDTOs(entities);
  }
}
