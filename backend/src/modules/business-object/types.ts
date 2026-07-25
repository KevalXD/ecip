import { BusinessObjectStatus, ProcessingStatus } from "../../generated/prisma/client.js";

export interface BusinessObjectDTO {
  id: string;
  title: string;
  type: string;
  description: string | null;
  status: BusinessObjectStatus;
  confidence: number;
  createdAt: string;
  updatedAt: string;
  lastArtifactAt: string | null;
  
  // AI/Metadata fields calculated from the context
  sourceCount: number;
  processingStatus: ProcessingStatus;
  reviewStatus: string;
  
  // Optional relations
  artifacts?: any[];
}

export interface BusinessObjectListDTO {
  items: BusinessObjectDTO[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}
