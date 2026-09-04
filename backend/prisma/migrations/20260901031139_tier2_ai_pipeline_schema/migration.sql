-- CreateEnum
CREATE TYPE "AIProvider" AS ENUM ('GEMINI', 'OPENROUTER', 'OLLAMA');

-- CreateEnum
CREATE TYPE "ExtractionRunStatus" AS ENUM ('PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED');

-- CreateEnum
CREATE TYPE "EntityKind" AS ENUM ('PERSON', 'ORGANIZATION', 'DATE', 'AMOUNT', 'BUSINESS_OBJECT_REFERENCE', 'OTHER');

-- CreateEnum
CREATE TYPE "EntityResolutionMethod" AS ENUM ('EXACT_MATCH', 'FUZZY_MATCH', 'MANUAL');

-- CreateEnum
CREATE TYPE "RelationshipType" AS ENUM ('OWNS', 'BLOCKS', 'APPROVED_BY', 'REFERENCES', 'PART_OF');

-- CreateEnum
CREATE TYPE "RelationshipEvidenceKind" AS ENUM ('ENTITY_COOCCURRENCE', 'EXPLICIT_STATEMENT');

-- AlterTable
ALTER TABLE "Artifact" ADD COLUMN     "isSynthetic" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "ExtractionRun" (
    "id" TEXT NOT NULL,
    "artifactId" TEXT NOT NULL,
    "provider" "AIProvider" NOT NULL,
    "model" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "extractedTextHash" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "attempt" INTEGER NOT NULL DEFAULT 1,
    "retryOfRunId" TEXT,
    "status" "ExtractionRunStatus" NOT NULL DEFAULT 'PENDING',
    "errorMessage" TEXT,
    "rawResponse" JSONB,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "ExtractionRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Entity" (
    "id" TEXT NOT NULL,
    "businessObjectId" TEXT NOT NULL,
    "canonicalLabel" TEXT NOT NULL,
    "kind" "EntityKind" NOT NULL,
    "matchedBusinessObjectId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Entity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EntityMention" (
    "id" TEXT NOT NULL,
    "entityId" TEXT,
    "extractionRunId" TEXT NOT NULL,
    "artifactId" TEXT NOT NULL,
    "rawLabel" TEXT NOT NULL,
    "kind" "EntityKind" NOT NULL,
    "excerpt" TEXT,
    "confidence" DOUBLE PRECISION NOT NULL,
    "resolutionMethod" "EntityResolutionMethod",
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EntityMention_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Relationship" (
    "id" TEXT NOT NULL,
    "fromBusinessObjectId" TEXT NOT NULL,
    "toBusinessObjectId" TEXT NOT NULL,
    "type" "RelationshipType" NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Relationship_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RelationshipEvidence" (
    "id" TEXT NOT NULL,
    "relationshipId" TEXT NOT NULL,
    "kind" "RelationshipEvidenceKind" NOT NULL,
    "entityMentionId" TEXT,
    "artifactId" TEXT NOT NULL,
    "extractionRunId" TEXT NOT NULL,
    "excerpt" TEXT,
    "confidence" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RelationshipEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneratedInsight" (
    "id" TEXT NOT NULL,
    "businessObjectId" TEXT,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "sourceArtifactIds" TEXT[],
    "sourceEntityIds" TEXT[],
    "sourceRelationshipIds" TEXT[],
    "provider" "AIProvider" NOT NULL,
    "model" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GeneratedInsight_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ExtractionRun_artifactId_idx" ON "ExtractionRun"("artifactId");

-- CreateIndex
CREATE INDEX "ExtractionRun_status_idx" ON "ExtractionRun"("status");

-- CreateIndex
CREATE UNIQUE INDEX "ExtractionRun_idempotencyKey_attempt_key" ON "ExtractionRun"("idempotencyKey", "attempt");

-- CreateIndex
CREATE INDEX "Entity_businessObjectId_idx" ON "Entity"("businessObjectId");

-- CreateIndex
CREATE UNIQUE INDEX "Entity_businessObjectId_canonicalLabel_kind_key" ON "Entity"("businessObjectId", "canonicalLabel", "kind");

-- CreateIndex
CREATE INDEX "EntityMention_entityId_idx" ON "EntityMention"("entityId");

-- CreateIndex
CREATE INDEX "EntityMention_artifactId_idx" ON "EntityMention"("artifactId");

-- CreateIndex
CREATE INDEX "EntityMention_extractionRunId_idx" ON "EntityMention"("extractionRunId");

-- CreateIndex
CREATE UNIQUE INDEX "Relationship_fromBusinessObjectId_toBusinessObjectId_type_key" ON "Relationship"("fromBusinessObjectId", "toBusinessObjectId", "type");

-- CreateIndex
CREATE INDEX "RelationshipEvidence_relationshipId_idx" ON "RelationshipEvidence"("relationshipId");

-- AddForeignKey
ALTER TABLE "ExtractionRun" ADD CONSTRAINT "ExtractionRun_artifactId_fkey" FOREIGN KEY ("artifactId") REFERENCES "Artifact"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Entity" ADD CONSTRAINT "Entity_businessObjectId_fkey" FOREIGN KEY ("businessObjectId") REFERENCES "BusinessObject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Entity" ADD CONSTRAINT "Entity_matchedBusinessObjectId_fkey" FOREIGN KEY ("matchedBusinessObjectId") REFERENCES "BusinessObject"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntityMention" ADD CONSTRAINT "EntityMention_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "Entity"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntityMention" ADD CONSTRAINT "EntityMention_extractionRunId_fkey" FOREIGN KEY ("extractionRunId") REFERENCES "ExtractionRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntityMention" ADD CONSTRAINT "EntityMention_artifactId_fkey" FOREIGN KEY ("artifactId") REFERENCES "Artifact"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Relationship" ADD CONSTRAINT "Relationship_fromBusinessObjectId_fkey" FOREIGN KEY ("fromBusinessObjectId") REFERENCES "BusinessObject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Relationship" ADD CONSTRAINT "Relationship_toBusinessObjectId_fkey" FOREIGN KEY ("toBusinessObjectId") REFERENCES "BusinessObject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelationshipEvidence" ADD CONSTRAINT "RelationshipEvidence_relationshipId_fkey" FOREIGN KEY ("relationshipId") REFERENCES "Relationship"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelationshipEvidence" ADD CONSTRAINT "RelationshipEvidence_entityMentionId_fkey" FOREIGN KEY ("entityMentionId") REFERENCES "EntityMention"("id") ON DELETE SET NULL ON UPDATE CASCADE;
