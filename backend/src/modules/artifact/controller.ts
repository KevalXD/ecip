import { Request, Response } from "express";

import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import {
  CreateArtifactInput,
  GetArtifactInput,
  ListArtifactsQuery,
  UpdateArtifactInput
} from "./schema.js";
import { ArtifactService } from "./service.js";

const service = new ArtifactService();

export const createArtifact = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as CreateArtifactInput["body"];

  const artifact = await service.create(body, req.id);

  return ApiResponse.created(res, artifact, "Artifact created");
});

export const getArtifact = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validated?.params as GetArtifactInput["params"];

  const artifact = await service.findById(id, req.id);

  return ApiResponse.success(res, artifact, "Artifact retrieved");
});

export const listArtifacts = asyncHandler(async (req: Request, res: Response) => {
  const query = req.validated?.query as ListArtifactsQuery;

  const result = await service.list(query, req.id);

  return ApiResponse.success(res, result.items, "Artifacts retrieved", 200, {
    pagination: result.pagination
  });
});

export const updateArtifact = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validated?.params as GetArtifactInput["params"];
  const body = req.body as UpdateArtifactInput["body"];

  const artifact = await service.update(id, body, req.id);

  return ApiResponse.success(res, artifact, "Artifact updated");
});

export const deleteArtifact = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validated?.params as GetArtifactInput["params"];

  await service.delete(id, req.id);

  return ApiResponse.noContent(res);
});
