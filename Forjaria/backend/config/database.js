const { Sequelize } = require("sequelize");
const path = require("node:path");

const storage = process.env.FORJARIA_DATABASE_PATH;
if (!storage || !path.isAbsolute(storage)) {
  throw new Error(
    "O caminho absoluto do banco SQLite não foi configurado.",
  );
}

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage,
  logging: false,
  pool: {
    max: 1,
    min: 0,
    idle: 10000,
    acquire: 30000,
  },
  retry: {
    match: [/SQLITE_BUSY/, /SQLITE_LOCKED/],
    max: 5,
    backoffBase: 100,
    backoffExponent: 1.5,
  },
  hooks: {
    afterConnect(connection) {
      return new Promise((resolve, reject) => {
        connection.configure("busyTimeout", 15000);
        connection.run("PRAGMA foreign_keys = ON", (foreignKeyError) => {
          if (foreignKeyError) {
            reject(foreignKeyError);
            return;
          }
          resolve();
        });
      });
    },
  },
});

module.exports = sequelize;
