const express = require("express");
const cors = require("cors");
const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { Sequelize, QueryTypes } = require("sequelize");
const usuariosRouter = require("./index");

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  }),
);
app.use("/api", usuariosRouter);

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "forjaria-backend",
    databasePath: process.env.FORJARIA_DATABASE_PATH,
  });
});

app.get("/api/aprovacoes/:id/pdf", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      res.status(400).json({ mensagem: "ID de aprovação inválido." });
      return;
    }
    const Aprovacoes = require("./models/aprovacoes");
    const aprovacao = await Aprovacoes.findByPk(id);
    if (!aprovacao?.pdfPath) {
      res.status(404).json({ mensagem: "Esta aprovação ainda não possui um PDF compartilhado." });
      return;
    }
    res.json({ pdfPath: aprovacao.pdfPath });
  } catch (error) {
    console.error("Erro ao consultar o PDF da aprovação:", error);
    res.status(500).json({ mensagem: "Erro ao consultar o PDF da aprovação." });
  }
});

app.post("/api/aprovacoes/:id/pdf", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const pdfPath = req.body?.pdfPath;
    if (
      !Number.isSafeInteger(id) ||
      id < 1 ||
      typeof pdfPath !== "string" ||
      !path.isAbsolute(pdfPath)
    ) {
      res.status(400).json({ mensagem: "Dados do PDF inválidos." });
      return;
    }
    const Aprovacoes = require("./models/aprovacoes");
    const [updated] = await Aprovacoes.update(
      { pdfPath },
      { where: { id } },
    );
    if (!updated) {
      res.status(404).json({ mensagem: "A aprovação não foi encontrada." });
      return;
    }
    res.json({ pdfPath });
  } catch (error) {
    console.error("Erro ao registrar o PDF da aprovação:", error);
    res.status(500).json({ mensagem: "Erro ao registrar o PDF da aprovação." });
  }
});

app.post("/api/banco/backup", async (req, res) => {
  let temporaryPath;
  let backupPath;
  try {
    const destination = req.body?.destination;
    if (typeof destination !== "string" || !path.isAbsolute(destination)) {
      res.status(400).json({ mensagem: "O destino do backup é inválido." });
      return;
    }

    await fs.mkdir(path.dirname(destination), { recursive: true });
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const backupDirectory = path.join(
      path.dirname(process.env.FORJARIA_DATABASE_PATH),
      "backups",
    );
    await fs.mkdir(backupDirectory, { recursive: true });

    backupPath = path.join(
      backupDirectory,
      `forjaria-${timestamp}-${randomUUID().slice(0, 8)}.sqlite`,
    );
    temporaryPath = `${backupPath}.${process.pid}.tmp`;
    const sequelize = require("./config/database");

    await sequelize.query(
      `VACUUM INTO '${temporaryPath.replace(/'/g, "''")}'`,
    );

    const backupSequelize = new Sequelize({
      dialect: "sqlite",
      storage: temporaryPath,
      logging: false,
    });
    await backupSequelize.authenticate();
    const integrity = await backupSequelize.query(
      "PRAGMA integrity_check",
      { type: QueryTypes.SELECT },
    );
    await backupSequelize.close();
    if (
      !integrity.length ||
      integrity[0]?.integrity_check !== "ok"
    ) {
      throw new Error("O backup não passou na validação de integridade.");
    }

    await fs.rename(temporaryPath, backupPath);
    temporaryPath = undefined;

    if (path.resolve(destination) !== path.resolve(backupPath)) {
      await fs.copyFile(backupPath, destination);
    }

    res.json({ canceled: false, filePath: destination, centralBackup: backupPath });
  } catch (error) {
    if (temporaryPath) {
      await fs.rm(temporaryPath, { force: true }).catch(() => undefined);
    }
    console.error("Erro ao criar o backup SQLite:", error);
    res.status(500).json({ mensagem: `Não foi possível criar o backup: ${error.message}` });
  }
});
module.exports = app;
