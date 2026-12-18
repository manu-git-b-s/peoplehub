import express from "express";
import { Op, fn, col } from "sequelize";
import { Attendance, Employee, LeaveRequest } from "../../database/index.js";
import { requireAuth } from "../../middlewares/auth.js";

export const dashboardRouter = express.Router();

dashboardRouter.get(
  "/dashboard",
  requireAuth as express.RequestHandler,
  async (_req, res) => {
    const today = new Date().toISOString().slice(0, 10);
    const [
      totalEmployees,
      activeEmployees,
      onLeave,
      presentToday,
      pendingLeaves,
    ] = await Promise.all([
      Employee.count(),
      Employee.count({ where: { status: "Active" } }),
      Employee.count({ where: { status: "On leave" } }),
      Attendance.count({ where: { date: today, status: "Present" } }),
      LeaveRequest.count({ where: { status: { [Op.like]: "Pending%" } } }),
    ]);
    const departments = await Employee.findAll({
      attributes: ["department", [fn("COUNT", col("id")), "count"]],
      group: ["department"],
    });
    res.json({
      success: true,
      message: "Dashboard data retrieved",
      data: {
        metrics: {
          totalEmployees,
          activeEmployees,
          onLeave,
          presentToday,
          pendingLeaves,
        },
        departments: departments.map((row) => ({
          name: row.get("department") as string,
          count: Number(row.get("count")),
        })),
      },
    });
  },
);
