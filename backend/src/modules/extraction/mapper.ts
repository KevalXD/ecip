import type { EntityWithMentions } from "./repository.js";
import type { EntityDTO } from "./types.js";

export class EntityMapper {
  static toDTO(entity: EntityWithMentions): EntityDTO {
    const mentions = entity.mentions ?? [];

    const averageConfidence =
      mentions.length > 0
        ? mentions.reduce((sum, mention) => sum + mention.confidence, 0) / mentions.length
        : 0;

    return {
      id: entity.id,
      businessObjectId: entity.businessObjectId,
      canonicalLabel: entity.canonicalLabel,
      kind: entity.kind,
      matchedBusinessObjectId: entity.matchedBusinessObjectId,
      mentionCount: mentions.length,
      averageConfidence: Math.round(averageConfidence * 100) / 100,
      createdAt: entity.createdAt.toISOString(),
      mentions: mentions.map((mention) => ({
        id: mention.id,
        rawLabel: mention.rawLabel,
        excerpt: mention.excerpt,
        confidence: mention.confidence,
        artifactId: mention.artifactId,
        createdAt: mention.createdAt.toISOString(),
      })),
    };
  }

  static toDTOs(entities: EntityWithMentions[]): EntityDTO[] {
    return entities.map((entity) => this.toDTO(entity));
  }
}
