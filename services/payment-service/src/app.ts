import express from "express";
import cors from "cors";
import morgan from "morgan";
import { paymentRoutes } from "./routes/paymentRoutes";
import { errorHandler } from "./middleware/errorHandler";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(morgan("dev"));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "payment-service" });
  });

  app.use("/api/payments", paymentRoutes);

  app.use(errorHandler);

  return app;
}

