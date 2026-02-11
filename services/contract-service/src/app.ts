import express from "express";
import cors from "cors";
import morgan from "morgan";
import { contractRoutes } from "./routes/contractRoutes";
import { errorHandler } from "./middleware/errorHandler";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(morgan("dev"));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "contract-service" });
  });

  app.use("/api/contracts", contractRoutes);

  app.use(errorHandler);

  return app;
}

