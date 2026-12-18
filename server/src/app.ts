import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/error.js";
import { attendanceRouter } from "./modules/attendance/routes.js";
import { auditRouter } from "./modules/audit/routes.js";
import { authRouter } from "./modules/auth/routes.js";
import { dashboardRouter } from "./modules/dashboard/routes.js";
import { departmentsRouter } from "./modules/departments/routes.js";
import { employeesRouter } from "./modules/employees/routes.js";
import { healthRouter } from "./modules/health/routes.js";
import { leavesRouter } from "./modules/leaves/routes.js";
import { onboardingRouter } from "./modules/onboarding/routes.js";
import { recordsRouter } from "./modules/records/routes.js";

export const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
  }),
);

app.use("/api/v1", authRouter);
app.use("/api/v1", dashboardRouter);
app.use("/api/v1", employeesRouter);
app.use("/api/v1", departmentsRouter);
app.use("/api/v1", attendanceRouter);
app.use("/api/v1", leavesRouter);
app.use("/api/v1", auditRouter);
app.use("/api/v1", recordsRouter);
app.use("/api/v1", onboardingRouter);
app.use("/api/v1", healthRouter);

app.use(errorHandler);
