import express from "express";
import { Attendance } from "../../database/index.js";
import { getAuthenticatedUser, requireAuth } from "../../middlewares/auth.js";
import { AppError } from "../../middlewares/error.js";

export const attendanceRouter = express.Router();

attendanceRouter.post(
  "/attendance/clock-in",
  requireAuth as express.RequestHandler,
  async (req, res) => {
    const employeeId = Number(getAuthenticatedUser(req).id);
    const today = new Date().toISOString().slice(0, 10);
    const existing = await Attendance.findOne({
      where: { employeeId, date: today },
    });
    if (existing?.clockIn && !existing.clockOut)
      throw new AppError(409, "Already clocked in", "CLOCK_IN_EXISTS");
    const attendance =
      existing ??
      (await Attendance.create({ employeeId, date: today, status: "Present" }));
    await attendance.update({ clockIn: new Date(), status: "Present" });
    res.json({ success: true, message: "Clock-in recorded", data: attendance });
  },
);

attendanceRouter.post(
  "/attendance/clock-out",
  requireAuth as express.RequestHandler,
  async (req, res) => {
    const employeeId = Number(getAuthenticatedUser(req).id);
    const today = new Date().toISOString().slice(0, 10);
    const attendance = await Attendance.findOne({
      where: { employeeId, date: today },
    });
    if (!attendance?.clockIn)
      throw new AppError(409, "No active clock-in found", "CLOCK_IN_REQUIRED");
    if (attendance.clockOut)
      throw new AppError(409, "Already clocked out", "CLOCK_OUT_EXISTS");
    const now = new Date();
    const workingMinutes = Math.max(
      0,
      Math.round((now.getTime() - attendance.clockIn.getTime()) / 60000),
    );
    await attendance.update({ clockOut: now, workingMinutes });
    res.json({
      success: true,
      message: "Clock-out recorded",
      data: attendance,
    });
  },
);

attendanceRouter.get(
  "/attendance",
  requireAuth as express.RequestHandler,
  async (req, res) => {
    const employeeId = Number(
      req.query.employeeId ?? getAuthenticatedUser(req).id,
    );
    res.json({
      success: true,
      message: "Attendance retrieved",
      data: await Attendance.findAll({
        where: { employeeId },
        order: [["date", "DESC"]],
        limit: 31,
      }),
    });
  },
);
