import express from "express";
import { z } from "zod";
import { Department } from "../../database/index.js";
import { requireAuth, requireRole } from "../../middlewares/auth.js";

export const departmentsRouter = express.Router();

departmentsRouter.get(
  "/departments",
  requireAuth as express.RequestHandler,
  async (_req, res) => {
    res.json({
      success: true,
      message: "Departments retrieved",
      data: await Department.findAll({ order: [["name", "ASC"]] }),
    });
  },
);

departmentsRouter.post(
  "/departments",
  requireAuth as express.RequestHandler,
  requireRole("SUPER_ADMIN", "HR_ADMIN") as express.RequestHandler,
  async (req, res) => {
    const body = z
      .object({
        name: z.string().min(2).max(80),
        head: z.string().max(150).optional(),
        active: z.boolean().default(true),
      })
      .parse(req.body);
    const department = await Department.create(body);
    res.status(201).json({
      success: true,
      message: "Department created successfully",
      data: department,
    });
  },
);
