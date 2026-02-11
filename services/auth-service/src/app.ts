import express from "express";
import cors from "cors";
import morgan from "morgan";
import { authRoutes } from "./routes/authRoutes";
import { errorHandler } from "./middleware/errorHandler";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(morgan("dev"));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "auth-service" });
  });

  app.use("/api/auth", authRoutes);

  app.use(errorHandler);

  return app;
}

