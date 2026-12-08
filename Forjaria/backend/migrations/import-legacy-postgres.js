const fs = require("node:fs/promises");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { QueryTypes, Sequelize, Transaction } = require("sequelize");

const readLegacyPdfSettings = async (settingsPath) => {
  try {
    const settings = JSON.parse(await fs.readFile(settingsPath, "utf8"));
    if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
      throw new Error("As configurações antigas de PDF são inválidas.");
    }
    if (
      settings.pdfs !== undefined &&
      (!settings.pdfs ||
        typeof settings.pdfs !== "object" ||
        Array.isArray(settings.pdfs))
    ) {
      throw new Error("A lista de PDFs antigos possui formato inválido.");
    }
    return settings.pdfs || {};
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
};

const importLegacyPostgres = async ({
  app,
  postgresRuntime,
  sequelize,
  Usuarios,
  Aprovacoes,
  pdfDirectory,
}) => {
  if (!(await postgresRuntime.hasExistingData())) return null;

  let legacySequelize;
  try {
    await postgresRuntime.start();
    legacySequelize = new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        dialect: "postgres",
        logging: false,
        pool: { max: 1, min: 0 },
      },
    );

    await legacySequelize.authenticate();
    const [legacyUsers, legacyApprovals, legacyPdfs] = await Promise.all([
      legacySequelize.query(
        'SELECT id, nome, password FROM "usuarios" ORDER BY id',
        { type: QueryTypes.SELECT },
      ),
      legacySequelize.query(
        'SELECT id, auditor, equipamento, tipo, valvula, status, "createdAt", "updatedAt" FROM "aprovacoes" ORDER BY id',
        { type: QueryTypes.SELECT },
      ),
      readLegacyPdfSettings(
        path.join(app.getPath("userData"), "pdf-settings.json"),
      ),
    ]);

    const source = path
      .resolve(app.getPath("userData"), "postgres-data")
      .toLowerCase();
    let report;

    await sequelize.transaction(
      { type: Transaction.TYPES.IMMEDIATE },
      async (transaction) => {
        const [existingImport] = await sequelize.query(
          'SELECT source FROM "__legacy_migrations" WHERE source = :source',
          {
            replacements: { source },
            type: QueryTypes.SELECT,
            transaction,
          },
        );
        if (existingImport) return;

        report = {
          source,
          usersImported: 0,
          usersDeduplicated: 0,
          approvalsImported: 0,
          pdfsCopied: 0,
          changedUserIds: [],
          changedApprovalIds: [],
        };
        let nextUserId = (await Usuarios.max("id", { transaction })) ?? -1;
        let nextApprovalId =
          (await Aprovacoes.max("id", { transaction })) ?? 0;

        for (const legacyUser of legacyUsers) {
          const current = await Usuarios.findByPk(legacyUser.id, {
            transaction,
          });
          if (!current) {
            await Usuarios.create(legacyUser, { transaction });
            report.usersImported += 1;
            nextUserId = Math.max(nextUserId, legacyUser.id);
            continue;
          }

          if (
            current.nome === legacyUser.nome &&
            current.password === legacyUser.password
          ) {
            report.usersDeduplicated += 1;
            continue;
          }

          do {
            nextUserId += 1;
            if (nextUserId > 2147483647) {
              throw new Error(
                "Não há IDs de usuário disponíveis para mesclar os bancos antigos.",
              );
            }
          } while (await Usuarios.findByPk(nextUserId, { transaction }));

          await Usuarios.create(
            { ...legacyUser, id: nextUserId },
            { transaction },
          );
          report.usersImported += 1;
          report.changedUserIds.push({
            nome: legacyUser.nome,
            idAntigo: legacyUser.id,
            idNovo: nextUserId,
          });
        }

        await fs.mkdir(pdfDirectory, { recursive: true });

        for (const legacyApproval of legacyApprovals) {
          let id = legacyApproval.id;
          if (await Aprovacoes.findByPk(id, { transaction })) {
            do {
              nextApprovalId += 1;
              id = nextApprovalId;
              if (!Number.isSafeInteger(id)) {
                throw new Error(
                  "Não há IDs de aprovação disponíveis para mesclar os bancos antigos.",
                );
              }
            } while (await Aprovacoes.findByPk(id, { transaction }));
            report.changedApprovalIds.push({
              idAntigo: legacyApproval.id,
              idNovo: id,
            });
          } else {
            nextApprovalId = Math.max(nextApprovalId, id);
          }

          let pdfPath = null;
          const legacyPdfPath = legacyPdfs[String(legacyApproval.id)];
          if (legacyPdfPath !== undefined) {
            if (
              typeof legacyPdfPath !== "string" ||
              !path.isAbsolute(legacyPdfPath)
            ) {
              throw new Error(
                `O caminho do PDF da aprovação ${legacyApproval.id} é inválido.`,
              );
            }

            await fs.access(legacyPdfPath);
            const profileHash = createHash("sha256")
              .update(source)
              .digest("hex")
              .slice(0, 12);
            const importedDirectory = path.join(pdfDirectory, "importados");
            await fs.mkdir(importedDirectory, { recursive: true });
            pdfPath = path.join(
              importedDirectory,
              `${profileHash}-aprovacao-${id}.pdf`,
            );
            await fs.copyFile(legacyPdfPath, pdfPath);
            report.pdfsCopied += 1;
          }

          await Aprovacoes.create(
            {
              ...legacyApproval,
              id,
              pdfPath,
            },
            { transaction },
          );
          report.approvalsImported += 1;
        }

        await sequelize.query(
          'INSERT INTO "__legacy_migrations" (source, migratedAt, report) VALUES (:source, :migratedAt, :report)',
          {
            replacements: {
              source,
              migratedAt: new Date().toISOString(),
              report: JSON.stringify(report),
            },
            transaction,
          },
        );
      },
    );

    return report || null;
  } finally {
    try {
      await legacySequelize?.close();
    } finally {
      await postgresRuntime.stop();
    }
  }
};

module.exports = importLegacyPostgres;
