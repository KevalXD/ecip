import { performance } from "node:perf_hooks";

import logger from "../../config/logger.js";
import { Prisma } from "../../generated/prisma/client.js";
import AppError from "../../utils/AppError.js";
import { ArtifactMapper } from "./mapper.js";
import { ArtifactRepository } from "./repository.js";
import {
  CreateArtifactInput,
  ListArtifactsQuery,
  UpdateArtifactInput
} from "./schema.js";
import { ArtifactDTO, ArtifactListDTO } from "./types.js";

const ENTITY = "Artifact";

export class ArtifactService {
  constructor(
    private readonly repository = new ArtifactRepository()
  ) {}

  async create(
    input: CreateArtifactInput["body"],
    requestId?: string
  ): Promise<ArtifactDTO> {
    const start = performance.now();

    const businessObjectExists = await this.repository.businessObjectExists(
      input.businessObjectId
    );

    if (!businessObjectExists) {
      throw AppError.badRequest(
        `BusinessObject with id "${input.businessObjectId}" does not exist`
      );
    }

    let created;

    try {
      created = await this.repository.createArtifact({
        title: input.title,
        type: input.type,
        source: input.source,
        fileName: input.fileName ?? null,
        mimeType: input.mimeType ?? null,
        extractedText: input.extractedText ?? null,
        checksum: input.checksum ?? null,
        processingStatus: input.processingStatus,
        businessObject: { connect: { id: input.businessObjectId } }
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw AppError.conflict("An artifact with this checksum already exists");
      }

      throw error;
    }

    await this.repository.touchBusinessObjectLastArtifactAt(input.businessObjectId);

    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "create",
      durationMs: performance.now() - start,
      meta: { id: created.id, businessObjectId: input.businessObjectId }
    });

    return ArtifactMapper.toDTO(created);
  }

  async findById(id: string, requestId?: string): Promise<ArtifactDTO> {
    const start = performance.now();

    const artifact = await this.repository.findArtifactById(id);

    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "findById",
      durationMs: performance.now() - start,
      meta: { id, found: Boolean(artifact) }
    });

    if (!artifact) {
      throw AppError.notFound(`Artifact with id "${id}" was not found`);
    }

    return ArtifactMapper.toDTO(artifact);
  }

  async list(query: ListArtifactsQuery, requestId?: string): Promise<ArtifactListDTO> {
    const start = performance.now();

    const { page, limit, businessObjectId, type, processingStatus, search, sortBy, sortOrder } =
      query;

    const where: Prisma.ArtifactWhereInput = {
      ...(businessObjectId ? { businessObjectId } : {}),
      ...(type ? { type } : {}),
      ...(processingStatus ? { processingStatus } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { fileName: { contains: search, mode: "insensitive" } }
            ]
          }
        : {})
    };

    const [items, total] = await Promise.all([
      this.repository.findArtifacts({
        skip: (page - 1) * limit,
        take: limit,
        where,
        orderBy: { [sortBy]: sortOrder }
      }),
      this.repository.countArtifacts(where)
    ]);

    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "list",
      durationMs: performance.now() - start,
      meta: { page, limit, total }
    });

    return {
      items: ArtifactMapper.toDTOs(items),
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
    input: UpdateArtifactInput["body"],
    requestId?: string
  ): Promise<ArtifactDTO> {
    const start = performance.now();

    await this.assertExists(id);

    const updated = await this.repository.updateArtifact(id, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.type !== undefined ? { type: input.type } : {}),
      ...(input.source !== undefined ? { source: input.source } : {}),
      ...(input.fileName !== undefined ? { fileName: input.fileName } : {}),
      ...(input.mimeType !== undefined ? { mimeType: input.mimeType } : {}),
      ...(input.extractedText !== undefined ? { extractedText: input.extractedText } : {}),
      ...(input.checksum !== undefined ? { checksum: input.checksum } : {}),
      ...(input.processingStatus !== undefined
        ? {
            processingStatus: input.processingStatus,
            ...(input.processingStatus === "PROCESSED" ? { processedAt: new Date() } : {})
          }
        : {})
    });

    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "update",
      durationMs: performance.now() - start,
      meta: { id }
    });

    return ArtifactMapper.toDTO(updated);
  }

  async delete(id: string, requestId?: string): Promise<void> {
    const start = performance.now();

    await this.assertExists(id);

    await this.repository.deleteArtifact(id);

    logger.operation({
      requestId,
      entity: ENTITY,
      operation: "delete",
      durationMs: performance.now() - start,
      meta: { id }
    });
  }

  private async assertExists(id: string): Promise<void> {
    const existing = await this.repository.findArtifactById(id);

    if (!existing) {
      throw AppError.notFound(`Artifact with id "${id}" was not found`);
    }
  }
}
