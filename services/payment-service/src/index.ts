import "reflect-metadata";
import { AppDataSource } from "./data-source";
import { createApp } from "./app";
import { config } from "./config";

async function start() {
  try {
    await AppDataSource.initialize();
    console.log("Payment service: connected to MySQL");

    const app = createApp();
    app.listen(config.port, () => {
      console.log(`Payment service listening on port ${config.port}`);
    });
  } catch (err) {
    console.error("Failed to start Payment service", err);
    process.exit(1);
  }
}

void start();

