import express from "express";

export const healthRouter = express.Router();

healthRouter.get("/health", (_req, res) =>
  res.json({
    success: true,
    message: "PeopleHub API is healthy",
    data: { status: "ok" },
  }),
);
