import { ArtifactType, ProcessingStatus } from "../../generated/prisma/client.js";

export interface ArtifactDTO {
  id: string;
  businessObjectId: string;
  title: string;
  type: ArtifactType;
  source: string;
  fileName: string | null;
  mimeType: string | null;
  extractedText: string | null;
  checksum: string | null;
  processingStatus: ProcessingStatus;
  uploadedAt: string;
  processedAt: string | null;
  /** Minimal projection of the parent Business Object, to avoid an N+1 lookup client-side. */
  businessObject: { id: string; title: string } | null;
}

export interface ArtifactListDTO {
  items: ArtifactDTO[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}
