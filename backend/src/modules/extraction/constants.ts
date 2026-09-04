/**
 * Mirrors the `EntityKind` enum in `prisma/schema.prisma` exactly. Used
 * by `schema.ts` (validating raw LLM output) and `prompt.ts` (telling
 * the model what kinds are valid) — both are concerns about the shape
 * of text coming *from* the LLM, not about talking to Prisma, so they
 * don't need the generated Prisma client at all. `repository.ts` casts
 * a validated value here to the real `EntityKind` Prisma enum at the
 * DB boundary — safe because the string values are identical by
 * construction (this list exists specifically to mirror the schema).
 */
export const ENTITY_KIND_VALUES = ["PERSON", "ORGANIZATION", "DATE", "AMOUNT", "BUSINESS_OBJECT_REFERENCE", "OTHER"] as const;

export type EntityKindValue = (typeof ENTITY_KIND_VALUES)[number];
