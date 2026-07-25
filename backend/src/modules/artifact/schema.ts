import { z } from "zod";
import { ArtifactType, ProcessingStatus } from "../../generated/prisma/client.js";

export const createArtifactSchema = z.object({
  body: z.object({
    businessObjectId: z.string().uuid("Invalid Business Object ID format"),
    title: z.string().min(1, "Title is required").max(200),
    type: z.nativeEnum(ArtifactType),
    source: z.string().min(1, "Source is required").max(100),
    fileName: z.string().max(200).optional().nullable(),
    mimeType: z.string().max(100).optional().nullable(),
    extractedText: z.string().optional().nullable(),
    checksum: z.string().max(64).optional().nullable(),
    processingStatus: z.nativeEnum(ProcessingStatus).optional(),
  }),
});

export const updateArtifactSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    type: z.nativeEnum(ArtifactType).optional(),
    source: z.string().min(1).max(100).optional(),
    fileName: z.string().max(200).optional().nullable(),
    mimeType: z.string().max(100).optional().nullable(),
    extractedText: z.string().optional().nullable(),
    checksum: z.string().max(64).optional().nullable(),
    processingStatus: z.nativeEnum(ProcessingStatus).optional(),
  }),
  params: z.object({
    id: z.string().uuid("Invalid ID format"),
  }),
});

export const getArtifactSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid ID format"),
  }),
});

export const listArtifactsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    businessObjectId: z.string().uuid("Invalid Business Object ID format").optional(),
    type: z.nativeEnum(ArtifactType).optional(),
    processingStatus: z.nativeEnum(ProcessingStatus).optional(),
    search: z.string().optional(),
    sortBy: z.enum(["uploadedAt", "title", "fileName"]).default("uploadedAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  }),
});

export type CreateArtifactInput = z.infer<typeof createArtifactSchema>;
export type UpdateArtifactInput = z.infer<typeof updateArtifactSchema>;
export type ListArtifactsQuery = z.infer<typeof listArtifactsSchema>["query"];
export type GetArtifactInput = z.infer<typeof getArtifactSchema>;
