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
