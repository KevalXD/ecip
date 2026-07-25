import { Response } from "express";

export default class ApiResponse {
  static success<T>(
    res: Response,
    data: T,
    message = "Success",
    status = 200,
    meta?: Record<string, unknown>
  ): Response {
    return res.status(status).json({
      success: true,
      message,
      data,
      ...(meta ? { meta } : {})
    });
  }

  static created<T>(
    res: Response,
    data: T,
    message = "Created",
    meta?: Record<string, unknown>
  ): Response {
    return this.success(res, data, message, 201, meta);
  }

  static noContent(res: Response): Response {
    return res.status(204).send();
  }

  static error(
    res: Response,
    message: string,
    status = 500
  ): Response {
    return res.status(status).json({
      success: false,
      message
    });
  }
}