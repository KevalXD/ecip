# 10. Tier 2 AI Pipeline Design (Not Yet Implemented)

Status: **design only** — no code in this doc has been built. This is the plan for turning
Knowledge Graph and Insights from Tier 1 (real data, rule-based) into the AI-generated
capability described in `API.md` §18–22: entity/relationship extraction from artifact text,
and natural-language insight generation.

LLM: **Gemini API, free tier** (per product decision). See "Free tier constraints" below —
they materially shape this design, not just the budget.

---

## 1. Why this is a bigger lift than Tier 1

Tier 1 derives everything from fields that already exist (`status`, `confidence`,
`processingStatus`, timestamps, the BO↔Artifact link). Tier 2 needs to read
`Artifact.extractedText` and produce two new kinds of data that don't exist anywhere yet:

1. **Entities** mentioned inside an artifact's text (people, orgs, dates, amounts, other
   business objects referenced by name).
2. **Relationships** between Business Objects, inferred from those entities appearing
   across multiple artifacts (`OWNS`, `BLOCKS`, `APPROVED_BY`, `REFERENCES`, `PART_OF` —
   the `RelationshipType` union already sitting unused in `lib/types.ts`).

Both require calling an LLM per artifact (or batch of artifacts) and parsing structured
output back into the database — a new pipeline, not a new endpoint.

## 2. New Prisma models

> **⚠️ Superseded.** The models below are the *original* draft from this
> document's first pass — kept as-is for the historical record of how the
> design evolved. They were superseded during the Tier 2 Architecture Gate
> review (a single-`artifactId`-per-`Entity` design was identified as
> insufficient for answering "why does ECIP believe this entity exists" —
> no support for corroborating evidence across multiple artifacts, no
> audit trail for reprocessing). **`prisma/schema.prisma` is the ground
> truth** and implements the corrected, normalized design instead:
> `Entity` (canonical, deduplicated, no direct `artifactId`) +
> `EntityMention` (per-occurrence, one row per extraction hit) +
> `ExtractionRun` (per-attempt provenance/idempotency) +
> `RelationshipEvidence` (many-to-many evidence for `Relationship`). See
> the schema file itself for the authoritative field list — don't build
> against the draft below.

```prisma
model Entity {
  id               String   @id @default(uuid())
  businessObjectId String
  businessObject   BusinessObject @relation(fields: [businessObjectId], references: [id], onDelete: Cascade)
  artifactId       String
  artifact         Artifact @relation(fields: [artifactId], references: [id], onDelete: Cascade)
  label            String   // e.g. "Acme Corp", "Jane Doe"
  kind             EntityKind
  confidence       Float
  createdAt        DateTime @default(now())
}

enum EntityKind {
  PERSON
  ORGANIZATION
  DATE
  AMOUNT
  BUSINESS_OBJECT_REFERENCE
  OTHER
}

model Relationship {
  id                 String   @id @default(uuid())
  fromBusinessObjectId String
  toBusinessObjectId   String
  type               RelationshipType
  confidence         Float
  evidenceArtifactId String?  // which artifact this was inferred from
  createdAt          DateTime @default(now())

  @@unique([fromBusinessObjectId, toBusinessObjectId, type])
}

enum RelationshipType {
  OWNS
  BLOCKS
  APPROVED_BY
  REFERENCES
  PART_OF
}

model GeneratedInsight {
  id               String   @id @default(uuid())
  businessObjectId String?
  title            String
  summary          String
  severity         String   // reuse Tier 1's info/warning/danger vocabulary
  sourceArtifactIds String[] // Postgres text[] — which artifacts this was generated from
  generatedAt      DateTime @default(now())
  model            String   // e.g. "gemini-2.5-flash" — for auditability
}
```

`Entity`/`Relationship` map directly onto `lib/types.ts`'s already-defined (currently
unused) `Relationship` type. `GeneratedInsight` is a new, separate concept from Tier 1's
`Insight` (`lib/insights/build-insights.ts`) — rule-based insights stay rule-based and
instant; this adds LLM-generated ones alongside them, not instead of them.

## 3. Pipeline shape

```
Artifact created/updated (extractedText present)
        │
        ▼
  extraction queue (in-process job queue is enough at this scale —
  no need for Redis/BullMQ yet; a simple `pending: boolean` column
  polled every N seconds is fine for a hackathon-scale dataset)
        │
        ▼
  POST to Gemini (structured output: JSON schema for entities)
        │
        ▼
  persist Entity rows
        │
        ▼
  cross-artifact relationship pass (batched, not per-artifact —
  run periodically over Entities sharing a label across different
  Business Objects to infer Relationship rows)
        │
        ▼
  periodic GeneratedInsight pass (summarize what changed since last run)
```

New backend module: `modules/ai-pipeline/` — `extraction.service.ts` (Gemini calls +
JSON-schema-constrained output), `relationship.service.ts` (cross-artifact matching),
`insight.service.ts` (summary generation), plus a `routes.ts` exposing read-only
`GET /entities`, `GET /relationships`, `GET /generated-insights` (all scoped by
`businessObjectId` like the existing modules).

## 4. Gemini integration specifics

- **Model**: `gemini-2.5-flash` (or `flash-lite` for the higher-volume relationship/insight
  passes). Free tier does not include Pro-tier models reliably — design for Flash, not Pro.
- **Structured output**: use Gemini's JSON schema / `responseMimeType: "application/json"`
  mode so extraction doesn't need brittle prompt-parsing.
- **SDK**: `@google/genai` (the current unified Google GenAI SDK).
- **Secrets**: `GEMINI_API_KEY` added to `config/env.ts`'s Zod schema, same pattern as
  `DATABASE_URL`.

## 5. Free tier constraints that shape the design (not just cost)

Current (2026) Gemini free tier, gathered from public documentation — **verify against your
own Google AI Studio dashboard before building**, these numbers have moved before and will
again:

- Flash/Flash-Lite only reliably free; Pro is heavily rate-limited even on free tier.
- Roughly 10–15 requests/minute, and a per-day cap in the low hundreds to ~1,000
  depending on model — this is the real constraint at hackathon scale, not token cost.
- **Free tier prompts/responses may be used by Google for model training.** This is the
  one that actually matters for ECIP: artifacts are meant to hold real business
  documents — contracts, emails, vendor communications. Sending that content to a free-tier
  endpoint means it may leave the org's control. This needs an explicit decision (flagged
  to whoever owns this data, not assumed away): either (a) restrict Tier 2 to non-sensitive
  demo data only, (b) upgrade to a paid Gemini tier before processing anything real, or
  (c) redact/synthesize artifact text before sending it. Don't default silently to (a)
  without saying so in the UI — a "Generated with Gemini free tier — see data handling
  notice" disclosure belongs wherever `GeneratedInsight`/AI-derived `Relationship` content
  is displayed.

Design implications:
- Batch, don't stream per-artifact-per-request at creation time — queue and process on a
  timer (e.g. every few minutes) to stay under RPM/RPD caps as data grows.
- Cache/memoize: don't re-extract an artifact whose `extractedText` hasn't changed.
- Exponential backoff on 429s (standard, but worth calling out since free tier hits it
  more often than paid).

## 6. Frontend changes (once the above exists)

- `knowledge-graph/page.tsx`: fetch `/relationships` alongside `/business-objects`, feed
  both into a richer version of `buildKnowledgeGraphLayout` (or a new function) that draws
  BO↔BO edges, not just BO↔Artifact ones. The "Planned" callout at the bottom of the page
  becomes real and gets removed.
- `insights/page.tsx`: fetch `/generated-insights`, render alongside the existing rule-based
  `buildInsights()` output — two sections, clearly labeled ("Rule-based" vs "AI-generated"),
  since they have different trust/explainability characteristics and shouldn't be blended
  into one undifferentiated list.
- `business-objects/[id]/page.tsx`: the two remaining "Planned" sections (Relationships,
  Evidence references) get their real implementation here — `RelationshipGraph` (already
  built, currently unused) is the natural component for the Relationships section.

## 7. Suggested build order (mirrors the Tier 1 pattern that worked)

1. Prisma models + migration, no pipeline yet — verify schema.
2. `entities`/`relationships` read endpoints returning empty arrays — verify contract.
3. Extraction service against a handful of real artifacts, manually triggered — verify
   Gemini integration works before automating it.
4. Wire the periodic queue.
5. Relationship inference pass.
6. Insight generation pass.
7. Frontend last, same as Tier 1 — don't build UI against a pipeline that isn't producing
   real output yet.
