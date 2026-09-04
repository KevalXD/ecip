import { Request, Response } from "express";

import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import { EntityQueryService } from "./entity-query.service.js";
import type { ListEntitiesForBusinessObjectInput } from "./schema.js";

const service = new EntityQueryService();

export const listEntitiesForBusinessObject = asyncHandler(async (req: Request, res: Response) => {
  const { businessObjectId } = req.validated?.params as ListEntitiesForBusinessObjectInput["params"];

  const entities = await service.listForBusinessObject(businessObjectId, req.id);

  return ApiResponse.success(res, entities, "Entities retrieved");
});
