import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import argon2 from 'argon2';
import crypto from 'node:crypto';
import { z } from 'zod';
import { Op, fn, col, type WhereOptions } from 'sequelize';
import { env } from './config/env.js';
import { Attendance, AuditLog, Department, Employee, LeaveRequest, ModuleRecord, User } from './database/index.js';
import { AppError, errorHandler } from './middlewares/error.js';

export const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-8' }));

type AuthPayload = { id: number; role: User['role']; name: string };
function requireAuth(req: express.Request & { user?: AuthPayload }, res: express.Response, next: express.NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (!token) throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
  try {
    req.user = jwt.verify(token, env.accessSecret) as AuthPayload;
    next();
  } catch {
    throw new AppError(401, 'Access token is invalid or expired', 'UNAUTHORIZED');
  }
}
function requireRole(...roles: string[]) {
  return (req: express.Request & { user?: AuthPayload }, _res: express.Response, next: express.NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) throw new AppError(403, 'You do not have permission for this action', 'FORBIDDEN');
    next();
  };
}
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(8) });
app.post('/api/v1/auth/login', async (req, res) => {
  const body = loginSchema.parse(req.body);
  const user = await User.findOne({ where: { email: body.email, active: true } });
  if (!user || !(await argon2.verify(user.passwordHash, body.password))) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }
  const accessToken = jwt.sign({ id: user.id, role: user.role, name: user.name }, env.accessSecret, { expiresIn: '15m' });
  const refreshValue = crypto.randomBytes(48).toString('hex');
  res.cookie('peoplehub_refresh', refreshValue, { httpOnly: true, secure: env.nodeEnv === 'production', sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json({ success: true, message: 'Login successful', data: { accessToken, user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
});
app.post('/api/v1/auth/logout', (_req, res) => {
  res.clearCookie('peoplehub_refresh');
  res.json({ success: true, message: 'Logged out', data: null });
});
app.get('/api/v1/auth/me', requireAuth as express.RequestHandler, (req, res) => {
  res.json({ success: true, message: 'Current user retrieved', data: (req as express.Request & { user: AuthPayload }).user });
});

app.get('/api/v1/dashboard', requireAuth as express.RequestHandler, async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const [totalEmployees, activeEmployees, onLeave, presentToday, pendingLeaves] = await Promise.all([
    Employee.count(),
    Employee.count({ where: { status: 'Active' } }),
    Employee.count({ where: { status: 'On leave' } }),
    Attendance.count({ where: { date: today, status: 'Present' } }),
    LeaveRequest.count({ where: { status: { [Op.like]: 'Pending%' } } }),
  ]);
  const departments = await Employee.findAll({
    attributes: ['department', [fn('COUNT', col('id')), 'count']],
    group: ['department'],
  });
  res.json({
    success: true,
    message: 'Dashboard data retrieved',
    data: {
      metrics: { totalEmployees, activeEmployees, onLeave, presentToday, pendingLeaves },
      departments: departments.map(row => ({ name: row.get('department') as string, count: Number(row.get('count')) })),
    },
  });
});

const employeeSchema = z.object({
  employeeCode: z.string().min(3).max(30),
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  email: z.string().email(),
  phone: z.string().max(30).optional(),
  department: z.string().min(1).max(80),
  designation: z.string().min(1).max(80),
  status: z.enum(['Active', 'On leave', 'Inactive']).default('Active'),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reportingManager: z.string().max(150).optional(),
});

app.get('/api/v1/employees', requireAuth as express.RequestHandler, async (req, res) => {
  const page = Math.max(1, Number(req.query.page ?? 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)));
  const search = String(req.query.search ?? '').trim();
  const department = String(req.query.department ?? '').trim();
  const status = String(req.query.status ?? '').trim();
  const where: WhereOptions = {};
  if (department) where.department = department;
  if (status) where.status = status;
  const queryWhere: WhereOptions = search ? {
    ...where,
    [Op.or]: [
      { firstName: { [Op.like]: `%${search}%` } },
      { lastName: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
      { employeeCode: { [Op.like]: `%${search}%` } },
    ],
  } : where;
  const result = await Employee.findAndCountAll({ where: queryWhere, offset: (page - 1) * limit, limit, order: [['firstName', 'ASC']] });
  res.json({ success: true, message: 'Employees retrieved successfully', data: result.rows, meta: { page, limit, total: result.count, totalPages: Math.ceil(result.count / limit) } });
});
app.post('/api/v1/employees', requireAuth as express.RequestHandler, requireRole('SUPER_ADMIN', 'HR_ADMIN') as express.RequestHandler, async (req, res) => {
  const body = employeeSchema.parse(req.body);
  if (await Employee.findOne({ where: { [Op.or]: [{ email: body.email }, { employeeCode: body.employeeCode }] } })) {
    throw new AppError(409, 'Email or employee code already exists', 'EMPLOYEE_DUPLICATE');
  }
  const employee = await Employee.create(body);
  await AuditLog.create({ actorUserId: (req as express.Request & { user: AuthPayload }).user.id, action: 'EMPLOYEE_CREATED', resourceType: 'EMPLOYEE', resourceId: String(employee.id), changes: body });
  res.status(201).json({ success: true, message: 'Employee created successfully', data: employee });
});
app.patch('/api/v1/employees/:id', requireAuth as express.RequestHandler, requireRole('SUPER_ADMIN', 'HR_ADMIN') as express.RequestHandler, async (req, res) => {
  const employee = await Employee.findByPk(String(req.params.id));
  if (!employee) throw new AppError(404, 'Employee not found', 'NOT_FOUND');
  const body = employeeSchema.partial().parse(req.body);
  await employee.update(body);
  res.json({ success: true, message: 'Employee updated successfully', data: employee });
});
app.delete('/api/v1/employees/:id', requireAuth as express.RequestHandler, requireRole('SUPER_ADMIN', 'HR_ADMIN') as express.RequestHandler, async (req, res) => {
  const employee = await Employee.findByPk(String(req.params.id));
  if (!employee) throw new AppError(404, 'Employee not found', 'NOT_FOUND');
  await employee.destroy();
  res.json({ success: true, message: 'Employee deactivated successfully', data: null });
});

app.get('/api/v1/departments', requireAuth as express.RequestHandler, async (_req, res) => {
  res.json({ success: true, message: 'Departments retrieved', data: await Department.findAll({ order: [['name', 'ASC']] }) });
});
app.post('/api/v1/departments', requireAuth as express.RequestHandler, requireRole('SUPER_ADMIN', 'HR_ADMIN') as express.RequestHandler, async (req, res) => {
  const body = z.object({ name: z.string().min(2).max(80), head: z.string().max(150).optional(), active: z.boolean().default(true) }).parse(req.body);
  const department = await Department.create(body);
  res.status(201).json({ success: true, message: 'Department created successfully', data: department });
});

app.post('/api/v1/attendance/clock-in', requireAuth as express.RequestHandler, async (req, res) => {
  const employeeId = Number((req as express.Request & { user: AuthPayload }).user.id);
  const today = new Date().toISOString().slice(0, 10);
  const existing = await Attendance.findOne({ where: { employeeId, date: today } });
  if (existing?.clockIn && !existing.clockOut) throw new AppError(409, 'Already clocked in', 'CLOCK_IN_EXISTS');
  const attendance = existing ?? await Attendance.create({ employeeId, date: today, status: 'Present' });
  await attendance.update({ clockIn: new Date(), status: 'Present' });
  res.json({ success: true, message: 'Clock-in recorded', data: attendance });
});
app.post('/api/v1/attendance/clock-out', requireAuth as express.RequestHandler, async (req, res) => {
  const employeeId = Number((req as express.Request & { user: AuthPayload }).user.id);
  const today = new Date().toISOString().slice(0, 10);
  const attendance = await Attendance.findOne({ where: { employeeId, date: today } });
  if (!attendance?.clockIn) throw new AppError(409, 'No active clock-in found', 'CLOCK_IN_REQUIRED');
  if (attendance.clockOut) throw new AppError(409, 'Already clocked out', 'CLOCK_OUT_EXISTS');
  const now = new Date();
  const workingMinutes = Math.max(0, Math.round((now.getTime() - attendance.clockIn.getTime()) / 60000));
  await attendance.update({ clockOut: now, workingMinutes });
  res.json({ success: true, message: 'Clock-out recorded', data: attendance });
});
app.get('/api/v1/attendance', requireAuth as express.RequestHandler, async (req, res) => {
  const employeeId = Number(req.query.employeeId ?? (req as express.Request & { user: AuthPayload }).user.id);
  res.json({ success: true, message: 'Attendance retrieved', data: await Attendance.findAll({ where: { employeeId }, order: [['date', 'DESC']], limit: 31 }) });
});

app.get('/api/v1/leaves', requireAuth as express.RequestHandler, async (req, res) => {
  const employeeId = req.query.employeeId ? Number(req.query.employeeId) : undefined;
  const where = employeeId ? { employeeId } : {};
  res.json({ success: true, message: 'Leave requests retrieved', data: await LeaveRequest.findAll({ where, order: [['createdAt', 'DESC']] }) });
});
app.post('/api/v1/leaves', requireAuth as express.RequestHandler, async (req, res) => {
  const body = z.object({ employeeId: z.number().int().positive(), leaveType: z.string(), startDate: z.string(), endDate: z.string(), reason: z.string().min(3) }).parse(req.body);
  const overlapping = await LeaveRequest.count({ where: { employeeId: body.employeeId, startDate: { [Op.lte]: body.endDate }, endDate: { [Op.gte]: body.startDate }, status: { [Op.notIn]: ['Rejected', 'Cancelled'] } } });
  if (overlapping) throw new AppError(409, 'Leave request overlaps an existing request', 'OVERLAPPING_LEAVE');
  const leave = await LeaveRequest.create(body);
  res.status(201).json({ success: true, message: 'Leave request submitted', data: leave });
});
app.patch('/api/v1/leaves/:id/status', requireAuth as express.RequestHandler, requireRole('SUPER_ADMIN', 'HR_ADMIN', 'MANAGER') as express.RequestHandler, async (req, res) => {
  const body = z.object({ status: z.enum(['Approved', 'Rejected', 'Cancelled']) }).parse(req.body);
  const leave = await LeaveRequest.findByPk(String(req.params.id));
  if (!leave) throw new AppError(404, 'Leave request not found', 'NOT_FOUND');
  await leave.update({ status: body.status });
  res.json({ success: true, message: `Leave request ${body.status.toLowerCase()}`, data: leave });
});

app.get('/api/v1/audit', requireAuth as express.RequestHandler, requireRole('SUPER_ADMIN') as express.RequestHandler, async (_req, res) => {
  res.json({ success: true, message: 'Audit logs retrieved', data: await AuditLog.findAll({ order: [['createdAt', 'DESC']], limit: 100 }) });
});

app.get('/api/v1/records/:module', requireAuth as express.RequestHandler, async (req, res) => {
  const records = await ModuleRecord.findAll({
    where: { module: String(req.params.module).toLowerCase() },
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, message: 'Records retrieved', data: records });
});
app.post('/api/v1/records/:module', requireAuth as express.RequestHandler, async (req, res) => {
  const body = z.object({
    title: z.string().trim().min(2).max(191),
    status: z.string().trim().min(1).max(50).default('Active'),
    details: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).default({}),
  }).parse(req.body);
  const record = await ModuleRecord.create({
    module: String(req.params.module).toLowerCase(),
    ...body,
  });
  await AuditLog.create({
    actorUserId: (req as express.Request & { user: AuthPayload }).user.id,
    action: 'MODULE_RECORD_CREATED',
    resourceType: String(req.params.module),
    resourceId: String(record.id),
    changes: body,
  });
  res.status(201).json({ success: true, message: 'Record created successfully', data: record });
});
app.patch('/api/v1/records/:module/:id', requireAuth as express.RequestHandler, async (req, res) => {
  const record = await ModuleRecord.findOne({
    where: { id: String(req.params.id), module: String(req.params.module).toLowerCase() },
  });
  if (!record) throw new AppError(404, 'Record not found', 'NOT_FOUND');
  const body = z.object({
    title: z.string().trim().min(2).max(191).optional(),
    status: z.string().trim().min(1).max(50).optional(),
    details: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
  }).parse(req.body);
  await record.update(body);
  res.json({ success: true, message: 'Record updated successfully', data: record });
});
app.delete('/api/v1/records/:module/:id', requireAuth as express.RequestHandler, requireRole('SUPER_ADMIN', 'HR_ADMIN') as express.RequestHandler, async (req, res) => {
  const record = await ModuleRecord.findOne({
    where: { id: String(req.params.id), module: String(req.params.module).toLowerCase() },
  });
  if (!record) throw new AppError(404, 'Record not found', 'NOT_FOUND');
  await record.destroy();
  res.json({ success: true, message: 'Record deleted successfully', data: null });
});
app.get('/api/v1/health', (_req, res) => res.json({ success: true, message: 'PeopleHub API is healthy', data: { status: 'ok' } }));
app.use(errorHandler);
