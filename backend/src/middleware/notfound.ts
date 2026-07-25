import { Request, Response } from "express";

import AppError from "../utils/AppError";

export default function notFound(
  _req: Request,
  _res: Response
): never {
  throw AppError.notFound("Route not found");
}