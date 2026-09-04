import { z } from "zod";
import { ENTITY_KIND_VALUES } from "./constants.js";

/**
 * Mirrors `EntityMention`'s own fields in `prisma/schema.prisma`
 * (`rawLabel`→`label`, `kind`, `excerpt`, `confidence`) — no fields are
 * invented beyond what the schema already has a place for. This is
 * intentionally the *only* thing the extraction prompt asks for; no
 * relationship or summary fields, per Step 4 scope.
 */
export const rawExtractedEntitySchema = z.object({
  label: z.string().trim().min(1).max(200),
  kind: z.enum(ENTITY_KIND_VALUES),
  excerpt: z.string().max(500).optional(),
  confidence: z.number().min(0).max(1),
});

export const rawExtractionOutputSchema = z.object({
  // Cap is a deliberate small safety bound (not from the design doc) —
  // guards against a runaway/degenerate response before it ever reaches
  // persistence, not a business requirement.
  entities: z.array(rawExtractedEntitySchema).max(50),
});

export type RawExtractedEntity = z.infer<typeof rawExtractedEntitySchema>;
export type RawExtractionOutput = z.infer<typeof rawExtractionOutputSchema>;

/**
 * `businessObjectId` arrives as an Express mount-path param
 * (`/business-objects/:businessObjectId/entities`, `mergeParams: true`
 * on the sub-router — see routes.ts), not a route param of this
 * module's own router, but it's validated the same way as every other
 * `:id` param elsewhere in the codebase (getBusinessObjectSchema,
 * getArtifactSchema).
 */
export const listEntitiesForBusinessObjectSchema = z.object({
  params: z.object({
    businessObjectId: z.string().uuid("Invalid ID format"),
  }),
});

export type ListEntitiesForBusinessObjectInput = z.infer<typeof listEntitiesForBusinessObjectSchema>;
