import "reflect-metadata";
import { DataSource } from "typeorm";
import { config } from "./config";
import { Invoice } from "./entities/Invoice";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: config.db.host,
  port: config.db.port,
  username: config.db.username,
  password: config.db.password,
  database: config.db.database,
  entities: [Invoice],
  synchronize: true,
  logging: false
});

