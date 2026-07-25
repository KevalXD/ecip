import { Artifact } from "../../generated/prisma/client.js";
import { ArtifactDTO } from "./types.js";

export class ArtifactMapper {
  static toDTO(artifact: Artifact): ArtifactDTO {
    return {
      id: artifact.id,
      businessObjectId: artifact.businessObjectId,
      title: artifact.title,
      type: artifact.type,
      source: artifact.source,
      fileName: artifact.fileName,
      mimeType: artifact.mimeType,
      extractedText: artifact.extractedText,
      checksum: artifact.checksum,
      processingStatus: artifact.processingStatus,
      uploadedAt: artifact.uploadedAt.toISOString(),
      processedAt: artifact.processedAt ? artifact.processedAt.toISOString() : null,
    };
  }

  static toDTOs(artifacts: Artifact[]): ArtifactDTO[] {
    return artifacts.map(a => this.toDTO(a));
  }
}
