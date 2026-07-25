import { NextFunction, Request, RequestHandler, Response } from "express";
import { ZodTypeAny } from "zod";

import AppError from "../utils/AppError.js";

const validate =
  (schema: ZodTypeAny): RequestHandler =>
  (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params
    });

    if (!result.success) {
      return next(
        AppError.badRequest(result.error.issues[0]?.message ?? "Validation failed")
      );
    }

    const parsed = result.data as {
      body?: unknown;
      query?: unknown;
      params?: unknown;
    };

    // req.body can be safely reassigned. req.query is a read-only getter in
    // Express 5, so coerced/defaulted query and params are exposed via
    // req.validated instead of being written back onto the original props.
    req.body = parsed.body;

    req.validated = {
      query: parsed.query,
      params: parsed.params
    };

    next();
  };

export default validate;
