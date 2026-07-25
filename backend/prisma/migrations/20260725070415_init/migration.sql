-- CreateEnum
CREATE TYPE "BusinessObjectStatus" AS ENUM ('DISCOVERED', 'ACTIVE', 'UNDER_REVIEW', 'RESOLVED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ArtifactType" AS ENUM ('PDF', 'EMAIL', 'CHAT', 'SPREADSHEET', 'DOCUMENT', 'IMAGE', 'OTHER');

-- CreateEnum
CREATE TYPE "ProcessingStatus" AS ENUM ('UPLOADED', 'QUEUED', 'PROCESSING', 'PROCESSED', 'FAILED');

-- CreateTable
CREATE TABLE "BusinessObject" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT,
    "status" "BusinessObjectStatus" NOT NULL DEFAULT 'DISCOVERED',
    "confidence" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lastArtifactAt" TIMESTAMP(3),

    CONSTRAINT "BusinessObject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Artifact" (
    "id" TEXT NOT NULL,
    "businessObjectId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "ArtifactType" NOT NULL,
    "source" TEXT NOT NULL,
    "fileName" TEXT,
    "mimeType" TEXT,
    "extractedText" TEXT,
    "checksum" TEXT,
    "processingStatus" "ProcessingStatus" NOT NULL DEFAULT 'UPLOADED',
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),

    CONSTRAINT "Artifact_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BusinessObject_type_idx" ON "BusinessObject"("type");

-- CreateIndex
CREATE INDEX "BusinessObject_status_idx" ON "BusinessObject"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Artifact_checksum_key" ON "Artifact"("checksum");

-- CreateIndex
CREATE INDEX "Artifact_businessObjectId_idx" ON "Artifact"("businessObjectId");

-- CreateIndex
CREATE INDEX "Artifact_processingStatus_idx" ON "Artifact"("processingStatus");

-- AddForeignKey
ALTER TABLE "Artifact" ADD CONSTRAINT "Artifact_businessObjectId_fkey" FOREIGN KEY ("businessObjectId") REFERENCES "BusinessObject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
