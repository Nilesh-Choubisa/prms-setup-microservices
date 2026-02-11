import "reflect-metadata";
import { DataSource } from "typeorm";
import { config } from "./config";
import { Contract } from "./entities/Contract";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: config.db.host,
  port: config.db.port,
  username: config.db.username,
  password: config.db.password,
  database: config.db.database,
  entities: [Contract],
  synchronize: true,
  logging: false
});

