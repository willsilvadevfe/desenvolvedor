const { Sequelize } = require("sequelize");
const path = require("node:path");

require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const dbPort = Number(process.env.DB_PORT || 5432);
if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
  throw new Error("DB_PORT deve ser uma porta válida.");
}

if (process.env.DB_PASSWORD === undefined) {
  throw new Error("Defina DB_PASSWORD no arquivo .env.");
}

const sequelize = new Sequelize(
  process.env.DB_NAME || "usuarios",
  process.env.DB_USER || "postgres",
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || "127.0.0.1",
    dialect: "postgres",
    port: dbPort,
    logging: false,
  },
);

module.exports = sequelize;
