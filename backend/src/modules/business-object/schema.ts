import { z } from "zod";
import { BusinessObjectStatus } from "../../generated/prisma/client.js";

export const createBusinessObjectSchema = z.object({
  body: z.object({
    title: z.string().min(3, "Title must be at least 3 characters").max(200),
    type: z.string().min(2, "Type must be at least 2 characters").max(100),
    description: z.string().max(1000).optional().nullable(),
    status: z.nativeEnum(BusinessObjectStatus).optional(),
    confidence: z.number().min(0).max(1).optional(),
  }),
});

export const updateBusinessObjectSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200).optional(),
    type: z.string().min(2).max(100).optional(),
    description: z.string().max(1000).optional().nullable(),
    status: z.nativeEnum(BusinessObjectStatus).optional(),
    confidence: z.number().min(0).max(1).optional(),
  }),
  params: z.object({
    id: z.string().uuid("Invalid ID format"),
  }),
});

export const getBusinessObjectSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid ID format"),
  }),
});

export const listBusinessObjectsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    type: z.string().optional(),
    status: z.nativeEnum(BusinessObjectStatus).optional(),
    search: z.string().optional(),
    sortBy: z.enum(["createdAt", "updatedAt", "title", "confidence"]).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  }),
});

export type CreateBusinessObjectInput = z.infer<typeof createBusinessObjectSchema>;
export type UpdateBusinessObjectInput = z.infer<typeof updateBusinessObjectSchema>;
export type ListBusinessObjectsQuery = z.infer<typeof listBusinessObjectsSchema>["query"];
export type GetBusinessObjectInput = z.infer<typeof getBusinessObjectSchema>;
