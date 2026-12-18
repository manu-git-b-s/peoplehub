import express from "express";
import { Op } from "sequelize";
import { z } from "zod";
import { LeaveRequest } from "../../database/index.js";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import { AppError } from "../../middlewares/error.js";

export const leavesRouter = express.Router();

leavesRouter.get(
  "/leaves",
  requireAuth as express.RequestHandler,
  async (req, res) => {
    const employeeId = req.query.employeeId
      ? Number(req.query.employeeId)
      : undefined;
    const where = employeeId ? { employeeId } : {};
    res.json({
      success: true,
      message: "Leave requests retrieved",
      data: await LeaveRequest.findAll({
        where,
        order: [["createdAt", "DESC"]],
      }),
    });
  },
);

leavesRouter.post(
  "/leaves",
  requireAuth as express.RequestHandler,
  async (req, res) => {
    const body = z
      .object({
        employeeId: z.number().int().positive(),
        leaveType: z.string(),
        startDate: z.string(),
        endDate: z.string(),
        reason: z.string().min(3),
      })
      .parse(req.body);
    const overlapping = await LeaveRequest.count({
      where: {
        employeeId: body.employeeId,
        startDate: { [Op.lte]: body.endDate },
        endDate: { [Op.gte]: body.startDate },
        status: { [Op.notIn]: ["Rejected", "Cancelled"] },
      },
    });
    if (overlapping)
      throw new AppError(
        409,
        "Leave request overlaps an existing request",
        "OVERLAPPING_LEAVE",
      );
    const leave = await LeaveRequest.create(body);
    res
      .status(201)
      .json({ success: true, message: "Leave request submitted", data: leave });
  },
);

leavesRouter.patch(
  "/leaves/:id/status",
  requireAuth as express.RequestHandler,
  requireRole("SUPER_ADMIN", "HR_ADMIN", "MANAGER") as express.RequestHandler,
  async (req, res) => {
    const body = z
      .object({ status: z.enum(["Approved", "Rejected", "Cancelled"]) })
      .parse(req.body);
    const leave = await LeaveRequest.findByPk(String(req.params.id));
    if (!leave) throw new AppError(404, "Leave request not found", "NOT_FOUND");
    await leave.update({ status: body.status });
    res.json({
      success: true,
      message: `Leave request ${body.status.toLowerCase()}`,
      data: leave,
    });
  },
);
