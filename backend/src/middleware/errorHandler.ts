import { NextFunction, Request, Response } from "express";

import env from "../config/env.js";
import logger from "../config/logger.js";
import AppError from "../utils/AppError.js";

export default function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  let err: AppError;

  if (error instanceof AppError) {
    err = error;
  } else {
    logger.error("Unhandled Exception", error);

    err = new AppError(
      env.NODE_ENV === "production"
        ? "Internal Server Error"
        : error.message,
      500
    );
  }

  res.status(err.statusCode).json({
    success: false,
    message: err.message,
    // Echoed back so clients can surface it in support/bug reports; also
    // returned via the X-Request-Id response header on every request.
    requestId: req.id
  });
}
