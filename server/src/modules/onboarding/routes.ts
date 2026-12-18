import express from "express";
import { UserTourProgress } from "../../database/index.js";
import { getAuthenticatedUser, requireAuth } from "../../middlewares/auth.js";

export const onboardingRouter = express.Router();

onboardingRouter.get(
  "/onboarding/tour",
  requireAuth as express.RequestHandler,
  async (req, res) => {
    const userId = getAuthenticatedUser(req).id;
    const progress = await UserTourProgress.findByPk(userId);
    res.json({
      success: true,
      message: "Onboarding tour status retrieved",
      data: { completed: Boolean(progress?.completedAt) },
    });
  },
);

onboardingRouter.post(
  "/onboarding/tour/complete",
  requireAuth as express.RequestHandler,
  async (req, res) => {
    const userId = getAuthenticatedUser(req).id;
    const [progress] = await UserTourProgress.findOrCreate({
      where: { userId },
      defaults: { userId, completedAt: new Date() },
    });
    if (!progress.completedAt)
      await progress.update({ completedAt: new Date() });
    res.json({
      success: true,
      message: "Onboarding tour completion saved",
      data: { completed: true },
    });
  },
);
