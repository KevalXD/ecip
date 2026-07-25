import prisma from "../../config/prisma.js";
import { Prisma, BusinessObject, Artifact } from "../../generated/prisma/client.js";

type BusinessObjectWithArtifacts = BusinessObject & {
  artifacts?: Artifact[];
};

export class BusinessObjectRepository {
  async createBusinessObject(data: Prisma.BusinessObjectCreateInput): Promise<BusinessObjectWithArtifacts> {
    return prisma.businessObject.create({
      data,
      include: {
        artifacts: true,
      },
    });
  }

  async findBusinessObjectById(id: string): Promise<BusinessObjectWithArtifacts | null> {
    return prisma.businessObject.findUnique({
      where: { id },
      include: {
        artifacts: true,
      },
    });
  }

  async findBusinessObjects(params: {
    skip?: number;
    take?: number;
    where?: Prisma.BusinessObjectWhereInput;
    orderBy?: Prisma.BusinessObjectOrderByWithRelationInput;
  }): Promise<BusinessObjectWithArtifacts[]> {
    return prisma.businessObject.findMany({
      skip: params.skip,
      take: params.take,
      where: params.where,
      orderBy: params.orderBy,
      include: {
        artifacts: true,
      },
    });
  }

  async countBusinessObjects(where?: Prisma.BusinessObjectWhereInput): Promise<number> {
    return prisma.businessObject.count({
      where,
    });
  }

  async updateBusinessObject(id: string, data: Prisma.BusinessObjectUpdateInput): Promise<BusinessObjectWithArtifacts> {
    return prisma.businessObject.update({
      where: { id },
      data,
      include: {
        artifacts: true,
      },
    });
  }

  async deleteBusinessObject(id: string): Promise<BusinessObject> {
    return prisma.businessObject.delete({
      where: { id },
    });
  }
}