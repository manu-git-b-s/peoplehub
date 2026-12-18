import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = "APPLICATION_ERROR",
  ) {
    super(message);
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      code: "VALIDATION_ERROR",
      errors: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }
  if (err instanceof AppError) {
    res
      .status(err.status)
      .json({ success: false, message: err.message, code: err.code });
    return;
  }
  console.error(err);
  res.status(500).json({
    success: false,
    message: "An unexpected error occurred",
    code: "INTERNAL_ERROR",
  });
}
