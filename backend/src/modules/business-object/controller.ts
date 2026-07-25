import { Request, Response } from "express";

import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import { BusinessObjectService } from "./service.js";
import {
  CreateBusinessObjectInput,
  GetBusinessObjectInput,
  ListBusinessObjectsQuery,
  UpdateBusinessObjectInput
} from "./schema.js";

const service = new BusinessObjectService();

export const createBusinessObject = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as CreateBusinessObjectInput["body"];

  const businessObject = await service.create(body, req.id);

  return ApiResponse.created(res, businessObject, "Business object created");
});

export const getBusinessObject = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validated?.params as GetBusinessObjectInput["params"];

  const businessObject = await service.findById(id, req.id);

  return ApiResponse.success(res, businessObject, "Business object retrieved");
});

export const listBusinessObjects = asyncHandler(async (req: Request, res: Response) => {
  const query = req.validated?.query as ListBusinessObjectsQuery;

  const result = await service.list(query, req.id);

  return ApiResponse.success(res, result.items, "Business objects retrieved", 200, {
    pagination: result.pagination
  });
});

export const updateBusinessObject = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validated?.params as GetBusinessObjectInput["params"];
  const body = req.body as UpdateBusinessObjectInput["body"];

  const businessObject = await service.update(id, body, req.id);

  return ApiResponse.success(res, businessObject, "Business object updated");
});

export const deleteBusinessObject = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validated?.params as GetBusinessObjectInput["params"];

  await service.delete(id, req.id);

  return ApiResponse.noContent(res);
});
