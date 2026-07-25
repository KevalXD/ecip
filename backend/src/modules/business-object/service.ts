import { performance } from "node:perf_hooks";

import logger from "../../config/logger.js";
import { Prisma } from "../../generated/prisma/client.js";
import AppError from "../../utils/AppError.js";
import { BusinessObjectMapper } from "./mapper.js";
import { BusinessObjectRepository } from "./repository.js";
import {
  CreateBusinessObjectInput,
  ListBusinessObjectsQuery,
  UpdateBusinessObjectInput
} from "./schema.js";
import { BusinessObjectDTO, BusinessObjectListDTO } from "./types.js";

const ENTITY = "BusinessObject";

export class BusinessObjectService {
  constructor(
    private readonly repository = new BusinessObjectRepository()
  ) {}

  async create(
    input: CreateBusinessObjectInput["body"],
    requestId?: string
  ): Promise<BusinessObjectDTO> {
    const start = performance.now();

    const created = await this.repository.createBusinessObject({
      title: input.title,
      type: input.type,
      description: input.description ?? null,
      status: input.status,
      confidence: input.confidence
    });

    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "create",
      durationMs: performance.now() - start,
      meta: { id: created.id }
    });

    return BusinessObjectMapper.toDTO(created);
  }

  async findById(id: string, requestId?: string): Promise<BusinessObjectDTO> {
    const start = performance.now();

    const businessObject = await this.repository.findBusinessObjectById(id);

    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "findById",
      durationMs: performance.now() - start,
      meta: { id, found: Boolean(businessObject) }
    });

    if (!businessObject) {
      throw AppError.notFound(`BusinessObject with id "${id}" was not found`);
    }

    return BusinessObjectMapper.toDTO(businessObject);
  }

  async list(
    query: ListBusinessObjectsQuery,
    requestId?: string
  ): Promise<BusinessObjectListDTO> {
    const start = performance.now();

    const { page, limit, type, status, search, sortBy, sortOrder } = query;

    const where: Prisma.BusinessObjectWhereInput = {
      ...(type ? { type } : {}),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } }
            ]
          }
        : {})
    };

    const [items, total] = await Promise.all([
      this.repository.findBusinessObjects({
        skip: (page - 1) * limit,
        take: limit,
        where,
        orderBy: { [sortBy]: sortOrder }
      }),
      this.repository.countBusinessObjects(where)
    ]);

    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "list",
      durationMs: performance.now() - start,
      meta: { page, limit, total }
    });

    return {
      items: BusinessObjectMapper.toDTOs(items),
      pagination: {
        total,
        page,
        limit,
        pages: Math.max(1, Math.ceil(total / limit))
      }
    };
  }

  async update(
    id: string,
    input: UpdateBusinessObjectInput["body"],
    requestId?: string
  ): Promise<BusinessObjectDTO> {
    const start = performance.now();

    await this.assertExists(id);

    const updated = await this.repository.updateBusinessObject(id, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.type !== undefined ? { type: input.type } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.confidence !== undefined ? { confidence: input.confidence } : {})
    });

    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "update",
      durationMs: performance.now() - start,
      meta: { id }
    });

    return BusinessObjectMapper.toDTO(updated);
  }

  async delete(id: string, requestId?: string): Promise<void> {
    const start = performance.now();

    await this.assertExists(id);

    await this.repository.deleteBusinessObject(id);

    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "delete",
      durationMs: performance.now() - start,
      meta: { id }
    });
  }

  private async assertExists(id: string): Promise<void> {
    const existing = await this.repository.findBusinessObjectById(id);

    if (!existing) {
      throw AppError.notFound(`BusinessObject with id "${id}" was not found`);
    }
  }
}
