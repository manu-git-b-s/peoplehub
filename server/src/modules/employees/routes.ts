import express from "express";
import { Op, type WhereOptions } from "sequelize";
import { z } from "zod";
import { AuditLog, Employee } from "../../database/index.js";
import {
  getAuthenticatedUser,
  requireAuth,
  requireRole,
} from "../../middlewares/auth.js";
import { AppError } from "../../middlewares/error.js";

export const employeesRouter = express.Router();

const employeeSchema = z.object({
  employeeCode: z.string().min(3).max(30),
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  email: z.string().email(),
  phone: z.string().max(30).optional(),
  department: z.string().min(1).max(80),
  designation: z.string().min(1).max(80),
  status: z.enum(["Active", "On leave", "Inactive"]).default("Active"),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reportingManager: z.string().max(150).optional(),
});

employeesRouter.get(
  "/employees",
  requireAuth as express.RequestHandler,
  async (req, res) => {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)));
    const search = String(req.query.search ?? "").trim();
    const department = String(req.query.department ?? "").trim();
    const status = String(req.query.status ?? "").trim();
    const where: WhereOptions = {};
    if (department) where.department = department;
    if (status) where.status = status;
    const queryWhere: WhereOptions = search
      ? {
          ...where,
          [Op.or]: [
            { firstName: { [Op.like]: `%${search}%` } },
            { lastName: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { employeeCode: { [Op.like]: `%${search}%` } },
          ],
        }
      : where;
    const result = await Employee.findAndCountAll({
      where: queryWhere,
      offset: (page - 1) * limit,
      limit,
      order: [["firstName", "ASC"]],
    });
    res.json({
      success: true,
      message: "Employees retrieved successfully",
      data: result.rows,
      meta: {
        page,
        limit,
        total: result.count,
        totalPages: Math.ceil(result.count / limit),
      },
    });
  },
);

employeesRouter.post(
  "/employees",
  requireAuth as express.RequestHandler,
  requireRole("SUPER_ADMIN", "HR_ADMIN") as express.RequestHandler,
  async (req, res) => {
    const body = employeeSchema.parse(req.body);
    if (
      await Employee.findOne({
        where: {
          [Op.or]: [{ email: body.email }, { employeeCode: body.employeeCode }],
        },
      })
    ) {
      throw new AppError(
        409,
        "Email or employee code already exists",
        "EMPLOYEE_DUPLICATE",
      );
    }
    const employee = await Employee.create(body);
    await AuditLog.create({
      actorUserId: getAuthenticatedUser(req).id,
      action: "EMPLOYEE_CREATED",
      resourceType: "EMPLOYEE",
      resourceId: String(employee.id),
      changes: body,
    });
    res.status(201).json({
      success: true,
      message: "Employee created successfully",
      data: employee,
    });
  },
);

employeesRouter.patch(
  "/employees/:id",
  requireAuth as express.RequestHandler,
  requireRole("SUPER_ADMIN", "HR_ADMIN") as express.RequestHandler,
  async (req, res) => {
    const employee = await Employee.findByPk(String(req.params.id));
    if (!employee) throw new AppError(404, "Employee not found", "NOT_FOUND");
    const body = employeeSchema.partial().parse(req.body);
    await employee.update(body);
    res.json({
      success: true,
      message: "Employee updated successfully",
      data: employee,
    });
  },
);

employeesRouter.delete(
  "/employees/:id",
  requireAuth as express.RequestHandler,
  requireRole("SUPER_ADMIN", "HR_ADMIN") as express.RequestHandler,
  async (req, res) => {
    const employee = await Employee.findByPk(String(req.params.id));
    if (!employee) throw new AppError(404, "Employee not found", "NOT_FOUND");
    await employee.destroy();
    res.json({
      success: true,
      message: "Employee deactivated successfully",
      data: null,
    });
  },
);
