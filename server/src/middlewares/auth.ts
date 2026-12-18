import express from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { User } from "../database/index.js";
import { AppError } from "./error.js";

export type AuthPayload = { id: number; role: User["role"]; name: string };
export type AuthenticatedRequest = express.Request & { user?: AuthPayload };

export function getAuthenticatedUser(req: express.Request): AuthPayload {
  return (req as AuthenticatedRequest).user as AuthPayload;
}

export function requireAuth(
  req: AuthenticatedRequest,
  _res: express.Response,
  next: express.NextFunction,
) {
  const token = req.headers.authorization?.replace(/^Bearer /, "");
  if (!token)
    throw new AppError(401, "Authentication required", "UNAUTHORIZED");
  try {
    req.user = jwt.verify(token, env.accessSecret) as AuthPayload;
    next();
  } catch {
    throw new AppError(
      401,
      "Access token is invalid or expired",
      "UNAUTHORIZED",
    );
  }
}

export function requireRole(...roles: string[]) {
  return (
    req: AuthenticatedRequest,
    _res: express.Response,
    next: express.NextFunction,
  ) => {
    if (!req.user || !roles.includes(req.user.role))
      throw new AppError(
        403,
        "You do not have permission for this action",
        "FORBIDDEN",
      );
    next();
  };
}
