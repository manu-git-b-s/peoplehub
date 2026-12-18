import express from "express";
import { AuditLog } from "../../database/index.js";
import { requireAuth, requireRole } from "../../middlewares/auth.js";

export const auditRouter = express.Router();

auditRouter.get(
  "/audit",
  requireAuth as express.RequestHandler,
  requireRole("SUPER_ADMIN") as express.RequestHandler,
  async (_req, res) => {
    res.json({
      success: true,
      message: "Audit logs retrieved",
      data: await AuditLog.findAll({
        order: [["createdAt", "DESC"]],
        limit: 100,
      }),
    });
  },
);
