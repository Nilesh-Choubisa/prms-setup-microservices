import "reflect-metadata";
import { DataSource } from "typeorm";
import { config } from "./config";
import { Payment } from "./entities/Payment";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: config.db.host,
  port: config.db.port,
  username: config.db.username,
  password: config.db.password,
  database: config.db.database,
  entities: [Payment],
  synchronize: true,
  logging: false
});

