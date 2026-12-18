import express from "express";
import { z } from "zod";
import { AuditLog, ModuleRecord } from "../../database/index.js";
import {
  getAuthenticatedUser,
  requireAuth,
  requireRole,
} from "../../middlewares/auth.js";
import { AppError } from "../../middlewares/error.js";

export const recordsRouter = express.Router();

recordsRouter.get(
  "/records/:module",
  requireAuth as express.RequestHandler,
  async (req, res) => {
    const records = await ModuleRecord.findAll({
      where: { module: String(req.params.module).toLowerCase() },
      order: [["createdAt", "DESC"]],
    });
    res.json({ success: true, message: "Records retrieved", data: records });
  },
);

recordsRouter.post(
  "/records/:module",
  requireAuth as express.RequestHandler,
  async (req, res) => {
    const body = z
      .object({
        title: z.string().trim().min(2).max(191),
        status: z.string().trim().min(1).max(50).default("Active"),
        details: z
          .record(
            z.string(),
            z.union([z.string(), z.number(), z.boolean(), z.null()]),
          )
          .default({}),
      })
      .parse(req.body);
    const record = await ModuleRecord.create({
      module: String(req.params.module).toLowerCase(),
      ...body,
    });
    await AuditLog.create({
      actorUserId: getAuthenticatedUser(req).id,
      action: "MODULE_RECORD_CREATED",
      resourceType: String(req.params.module),
      resourceId: String(record.id),
      changes: body,
    });
    res.status(201).json({
      success: true,
      message: "Record created successfully",
      data: record,
    });
  },
);

recordsRouter.patch(
  "/records/:module/:id",
  requireAuth as express.RequestHandler,
  async (req, res) => {
    const record = await ModuleRecord.findOne({
      where: {
        id: String(req.params.id),
        module: String(req.params.module).toLowerCase(),
      },
    });
    if (!record) throw new AppError(404, "Record not found", "NOT_FOUND");
    const body = z
      .object({
        title: z.string().trim().min(2).max(191).optional(),
        status: z.string().trim().min(1).max(50).optional(),
        details: z
          .record(
            z.string(),
            z.union([z.string(), z.number(), z.boolean(), z.null()]),
          )
          .optional(),
      })
      .parse(req.body);
    await record.update(body);
    res.json({
      success: true,
      message: "Record updated successfully",
      data: record,
    });
  },
);

recordsRouter.delete(
  "/records/:module/:id",
  requireAuth as express.RequestHandler,
  requireRole("SUPER_ADMIN", "HR_ADMIN") as express.RequestHandler,
  async (req, res) => {
    const record = await ModuleRecord.findOne({
      where: {
        id: String(req.params.id),
        module: String(req.params.module).toLowerCase(),
      },
    });
    if (!record) throw new AppError(404, "Record not found", "NOT_FOUND");
    await record.destroy();
    res.json({
      success: true,
      message: "Record deleted successfully",
      data: null,
    });
  },
);
