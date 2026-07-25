import { BusinessObject, Artifact } from "../../generated/prisma/client.js";
import { BusinessObjectDTO } from "./types.js";
import { ArtifactMapper } from "../artifact/mapper.js";

type BusinessObjectWithArtifacts = BusinessObject & {
  artifacts?: Artifact[];
};

export class BusinessObjectMapper {
  static toDTO(bo: BusinessObjectWithArtifacts): BusinessObjectDTO {
    const artifacts = bo.artifacts || [];
    
    // Calculate processingStatus from artifacts status
    let processingStatus: "UPLOADED" | "QUEUED" | "PROCESSING" | "PROCESSED" | "FAILED" = "UPLOADED";
      
    if (artifacts.length > 0) {
      const statuses = artifacts.map(a => a.processingStatus);
      if (statuses.includes("FAILED")) {
        processingStatus = "FAILED";
      } else if (statuses.includes("PROCESSING")) {
        processingStatus = "PROCESSING";
      } else if (statuses.includes("QUEUED")) {
        processingStatus = "QUEUED";
      } else if (statuses.every(s => s === "PROCESSED")) {
        processingStatus = "PROCESSED";
      } else {
        processingStatus = "PROCESSING";
      }
    }

    return {
      id: bo.id,
      title: bo.title,
      type: bo.type,
      description: bo.description,
      status: bo.status,
      confidence: bo.confidence,
      createdAt: bo.createdAt.toISOString(),
      updatedAt: bo.updatedAt.toISOString(),
      lastArtifactAt: bo.lastArtifactAt ? bo.lastArtifactAt.toISOString() : null,
      sourceCount: artifacts.length,
      processingStatus: processingStatus as any,
      reviewStatus: bo.status === "UNDER_REVIEW" ? "IN_PROGRESS" : bo.status,
      artifacts: bo.artifacts ? ArtifactMapper.toDTOs(bo.artifacts) : undefined,
    };
  }

  static toDTOs(bos: BusinessObjectWithArtifacts[]): BusinessObjectDTO[] {
    return bos.map(bo => this.toDTO(bo));
  }
}
