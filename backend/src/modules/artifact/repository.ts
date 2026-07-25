import prisma from "../../config/prisma.js";
import { Artifact, Prisma } from "../../generated/prisma/client.js";

export class ArtifactRepository {
  async createArtifact(data: Prisma.ArtifactCreateInput): Promise<Artifact> {
    return prisma.artifact.create({ data });
  }

  async findArtifactById(id: string): Promise<Artifact | null> {
    return prisma.artifact.findUnique({ where: { id } });
  }

  async findArtifacts(params: {
    skip?: number;
    take?: number;
    where?: Prisma.ArtifactWhereInput;
    orderBy?: Prisma.ArtifactOrderByWithRelationInput;
  }): Promise<Artifact[]> {
    return prisma.artifact.findMany({
      skip: params.skip,
      take: params.take,
      where: params.where,
      orderBy: params.orderBy
    });
  }

  async countArtifacts(where?: Prisma.ArtifactWhereInput): Promise<number> {
    return prisma.artifact.count({ where });
  }

  async updateArtifact(id: string, data: Prisma.ArtifactUpdateInput): Promise<Artifact> {
    return prisma.artifact.update({ where: { id }, data });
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
