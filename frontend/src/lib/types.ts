/**
 * Domain types for ECIP entities.
 *
 * `BusinessObject` and `Artifact` mirror the *actual* backend contract —
 * verified against `backend/prisma/schema.prisma` and the
 * Repository/Service/Mapper layers in `backend/src/modules/**`, which is
 * the source of truth. `API.md` is written a version ahead of the
 * implementation in a few places (e.g. it documents `name`/closed enums
 * for fields that are `title`/free-form strings in the real schema), so
 * where the two disagree, the running backend wins.
 *
 * `Relationship`, `EvidenceReference`, and `IntelligenceBrief` are
 * frontend-defined shapes with no backend source yet — the equivalents
 * (Entity/Relationship/Recommendation APIs) are listed as "Planned" in
 * API.md §18–22, and the routes that would show them (dashboard briefs,
 * detail-page relationships/evidence) render an explicit "Planned"
 * `EmptyState` instead of standing mock data. `TimelineEvent` and
 * `ActivityItem` are real today: both are populated from actual
 * Business Object / Artifact timestamps (see dashboard and detail page),
 * not mocks — the types just don't assume every event originates from
 * the (not-yet-built) AI pipeline.
 */

// ---- Business Object (live backend contract) -----------------------------

/** The real Prisma enum. `type` itself is a free-form string column, not
 * an enum — see `KNOWN_BUSINESS_OBJECT_TYPES` in `lib/meta.ts` for the
 * conventional values used by seed/demo data. */
export type BusinessObjectStatus = "DISCOVERED" | "ACTIVE" | "UNDER_REVIEW" | "RESOLVED" | "ARCHIVED";

/** Derived server-side from the artifacts attached to a Business Object
 * (see `BusinessObjectMapper.toDTO`); not independently settable. */
export type ProcessingStatus = "UPLOADED" | "QUEUED" | "PROCESSING" | "PROCESSED" | "FAILED";

export interface BusinessObject {
  id: string;
  title: string;
  /** Free-form category string (e.g. "PROJECT", "CLIENT") — not a closed enum on the backend. */
  type: string;
  description: string | null;
  status: BusinessObjectStatus;
  confidence: number; // 0–1
  createdAt: string;
  updatedAt: string;
  lastArtifactAt: string | null;
  /** Count of artifacts linked to this Business Object. */
  sourceCount: number;
  /** Aggregate processing status across all linked artifacts. */
  processingStatus: ProcessingStatus;
  /** Currently mirrors `status` server-side (`UNDER_REVIEW` → "IN_PROGRESS", else the raw status). */
  reviewStatus: string;
  /** Present on `GET /business-objects/:id`; omitted from list responses. */
  artifacts?: Artifact[];
}

// ---- Artifact (live backend contract) -------------------------------------

/** The real Prisma enum for artifact media type. */
export type ArtifactType = "PDF" | "EMAIL" | "CHAT" | "SPREADSHEET" | "DOCUMENT" | "IMAGE" | "OTHER";

export interface Artifact {
  id: string;
  businessObjectId: string;
  title: string;
  type: ArtifactType;
  /** Free-form origin string (e.g. "manual", "gmail-sync") — not a closed enum on the backend. */
  source: string;
  fileName: string | null;
  mimeType: string | null;
  extractedText: string | null;
  checksum: string | null;
  processingStatus: ProcessingStatus;
  uploadedAt: string;
  processedAt: string | null;
  /** Minimal projection of the parent Business Object, added server-side to avoid an N+1 lookup. */
  businessObject: { id: string; title: string } | null;
}

// ---- Entity / EntityMention (live backend contract, Step 5) --------------
// Real as of Tier 2 Step 5: `GET /business-objects/:id/entities`, backed by
// already-persisted Entity/EntityMention rows from the Step 4 extraction
// pipeline (see backend/src/modules/extraction/entity-query.service.ts).
// Mirrors backend/prisma/schema.prisma's `EntityKind` enum exactly.

export type EntityKind = "PERSON" | "ORGANIZATION" | "DATE" | "AMOUNT" | "BUSINESS_OBJECT_REFERENCE" | "OTHER";

export interface EntityMention {
  id: string;
  rawLabel: string;
  excerpt: string | null;
  confidence: number; // 0–1
  artifactId: string;
  createdAt: string;
}

export interface Entity {
  id: string;
  businessObjectId: string;
  canonicalLabel: string;
  kind: EntityKind;
  /** Set only when kind = BUSINESS_OBJECT_REFERENCE and resolution matched an existing BusinessObject. Null for every other kind today — relationship inference (not yet built) is what would populate cross-BO links from this. */
  matchedBusinessObjectId: string | null;
  mentionCount: number;
  averageConfidence: number; // 0–1, mean of this entity's mentions
  createdAt: string;
  mentions: EntityMention[];
}

// ---- Forward-looking types (frontend-defined, unconfirmed contract) ------
// No backend endpoint exists for these yet — see API.md §18–22 ("Planned").
// Kept behind the same repository-style access functions in
// `lib/mock/relationships.ts` so they can be swapped for a real fetch
// later without changing component props.

export type RelationshipType = "OWNS" | "BLOCKS" | "APPROVED_BY" | "REFERENCES" | "PART_OF";

export interface Relationship {
  id: string;
  businessObjectId: string;
  type: RelationshipType;
  label: string;
  targetLabel: string;
  targetType: "artifact" | "businessObject" | "person";
}

export interface TimelineEvent {
  id: string;
  businessObjectId: string;
  title: string;
  description?: string;
  timestamp: string;
  artifactId?: string;
  confidence?: number;
}

export interface EvidenceReference {
  id: string;
  artifactId: string;
  businessObjectId: string;
  excerpt: string;
  sourceLabel: string;
  timestamp: string;
  confidence?: number;
}

export interface IntelligenceBrief {
  id: string;
  businessObjectId: string;
  title: string;
  summary: string;
  confidence: number;
  sourceCount: number;
  generatedAt: string;
}

export interface ActivityItem {
  id: string;
  kind: "artifact_added" | "insight_generated" | "status_changed" | "conflict_detected";
  label: string;
  targetLabel: string;
  timestamp: string;
}

export interface Kpi {
  id: string;
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "flat";
}
