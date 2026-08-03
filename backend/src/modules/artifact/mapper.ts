import { Artifact } from "../../generated/prisma/client.js";
import { ArtifactWithBusinessObject } from "./repository.js";
import { ArtifactDTO } from "./types.js";

export class ArtifactMapper {
  static toDTO(artifact: Artifact | ArtifactWithBusinessObject): ArtifactDTO {
    const businessObject =
      "businessObject" in artifact && artifact.businessObject
        ? { id: artifact.businessObject.id, title: artifact.businessObject.title }
        : null;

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
      businessObject,
    };
  }

  static toDTOs(artifacts: (Artifact | ArtifactWithBusinessObject)[]): ArtifactDTO[] {
    return artifacts.map(a => this.toDTO(a));
  }
}
