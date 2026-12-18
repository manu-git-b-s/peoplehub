import express from "express";
import argon2 from "argon2";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../../config/env.js";
import { User } from "../../database/index.js";
import { requireAuth, getAuthenticatedUser } from "../../middlewares/auth.js";
import { AppError } from "../../middlewares/error.js";

export const authRouter = express.Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

authRouter.post("/auth/login", async (req, res) => {
  const body = loginSchema.parse(req.body);
  const user = await User.findOne({
    where: { email: body.email, active: true },
  });
  if (!user || !(await argon2.verify(user.passwordHash, body.password))) {
    throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }
  const accessToken = jwt.sign(
    { id: user.id, role: user.role, name: user.name },
    env.accessSecret,
    { expiresIn: "15m" },
  );
  const refreshValue = crypto.randomBytes(48).toString("hex");
  res.cookie("peoplehub_refresh", refreshValue, {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.json({
    success: true,
    message: "Login successful",
    data: {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
});

authRouter.post("/auth/logout", (_req, res) => {
  res.clearCookie("peoplehub_refresh");
  res.json({ success: true, message: "Logged out", data: null });
});

authRouter.get(
  "/auth/me",
  requireAuth as express.RequestHandler,
  (req, res) => {
    res.json({
      success: true,
      message: "Current user retrieved",
      data: getAuthenticatedUser(req),
    });
  },
);
