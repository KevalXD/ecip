import prisma from "../../config/prisma.js";
import { Artifact, Prisma } from "../../generated/prisma/client.js";

// Frontend list/detail views need the parent Business Object's title to
// avoid an N+1 lookup client-side, so we include a minimal projection of
// it alongside the Artifact record.
export type ArtifactWithBusinessObject = Artifact & {
  businessObject?: { id: string; title: string } | null;
};

const businessObjectSummaryInclude = {
  businessObject: {
    select: { id: true, title: true }
  }
} satisfies Prisma.ArtifactInclude;

export class ArtifactRepository {
  async createArtifact(data: Prisma.ArtifactCreateInput): Promise<ArtifactWithBusinessObject> {
    return prisma.artifact.create({ data, include: businessObjectSummaryInclude });
  }

  async findArtifactById(id: string): Promise<ArtifactWithBusinessObject | null> {
    return prisma.artifact.findUnique({ where: { id }, include: businessObjectSummaryInclude });
  }

  async findArtifacts(params: {
    skip?: number;
    take?: number;
    where?: Prisma.ArtifactWhereInput;
    orderBy?: Prisma.ArtifactOrderByWithRelationInput;
  }): Promise<ArtifactWithBusinessObject[]> {
    return prisma.artifact.findMany({
      skip: params.skip,
      take: params.take,
      where: params.where,
      orderBy: params.orderBy,
      include: businessObjectSummaryInclude
    });
  }

  async countArtifacts(where?: Prisma.ArtifactWhereInput): Promise<number> {
    return prisma.artifact.count({ where });
  }

  async updateArtifact(id: string, data: Prisma.ArtifactUpdateInput): Promise<ArtifactWithBusinessObject> {
    return prisma.artifact.update({ where: { id }, data, include: businessObjectSummaryInclude });
  }

  async deleteArtifact(id: string): Promise<Artifact> {
    return prisma.artifact.delete({ where: { id } });
  }

  async businessObjectExists(businessObjectId: string): Promise<boolean> {
    const count = await prisma.businessObject.count({
      where: { id: businessObjectId }
    });

    return count > 0;
  }

  async touchBusinessObjectLastArtifactAt(businessObjectId: string): Promise<void> {
    await prisma.businessObject.update({
      where: { id: businessObjectId },
      data: { lastArtifactAt: new Date() }
    });
  }
}
