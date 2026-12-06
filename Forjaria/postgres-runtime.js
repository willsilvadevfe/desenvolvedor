const { spawn } = require("node:child_process");
const { randomBytes } = require("node:crypto");
const fs = require("node:fs/promises");
const net = require("node:net");
const path = require("node:path");

const DATABASE_NAME = "usuarios";
const DATABASE_USER = "forjaria_app";

const createPostgresRuntime = ({ app, safeStorage }) => {
  let postgresBin;
  let postgresData;
  let postgresManaged = false;

  const getResourceRoot = () =>
    app.isPackaged
      ? path.join(process.resourcesPath, "postgresql")
      : path.join(__dirname, "build-resources", "postgresql");

  const runProcess = (
    executable,
    args,
    {
      allowFailure = false,
      env = process.env,
      sensitiveValues = [],
      captureOutput = true,
    } = {},
  ) =>
    new Promise((resolve, reject) => {
      const child = spawn(executable, args, {
        env,
        stdio: captureOutput ? ["ignore", "pipe", "pipe"] : "ignore",
        windowsHide: true,
      });
      let output = "";

      const appendOutput = (chunk) => {
        output = `${output}${chunk}`.slice(-8000);
      };

      if (captureOutput) {
        child.stdout.setEncoding("utf8");
        child.stderr.setEncoding("utf8");
        child.stdout.on("data", appendOutput);
        child.stderr.on("data", appendOutput);
      }
      child.once("error", reject);
      child.once("close", (code, signal) => {
        const sanitizedOutput = sensitiveValues.reduce(
          (text, value) => text.replaceAll(value, "[redacted]"),
          output.trim(),
        );
        const result = { code, output: sanitizedOutput };

        if (code === 0 || allowFailure) {
          resolve(result);
          return;
        }

        reject(
          new Error(
            sanitizedOutput ||
              `${path.basename(executable)} encerrou com código ${code ?? signal}.`,
          ),
        );
      });

  const readFileTail = async (filePath, maxBytes = 8000) => {
      let file;
      try {
        file = await fs.open(filePath, "r");
        const { size } = await file.stat();
        const length = Math.min(size, maxBytes);
        const buffer = Buffer.alloc(length);
        await file.read(buffer, 0, length, size - length);
        return buffer.toString("utf8").trim();
      } catch (error) {
        if (error.code === "ENOENT") {
          return "";
        }
        throw error;
      } finally {
        await file?.close();
      }
  };
    });

  const pathExists = async (targetPath) => {
    try {
      await fs.access(targetPath);
      return true;
    } catch (error) {
      if (error.code === "ENOENT") {
        return false;
      }
      throw error;
    }
  };

  const getCredentials = async () => {
    if (!safeStorage.isEncryptionAvailable()) {
      throw new Error(
        "O Windows não disponibilizou a proteção local de credenciais. Não é seguro iniciar o banco sem ela.",
      );
    }

    const credentialsPath = path.join(
      app.getPath("userData"),
      "postgres-credentials.json",
    );

    try {
      const stored = JSON.parse(await fs.readFile(credentialsPath, "utf8"));
      if (
        stored.version !== 1 ||
        typeof stored.adminPassword !== "string" ||
        typeof stored.appPassword !== "string"
      ) {
        throw new Error("O arquivo local de credenciais possui formato inválido.");
      }

      return {
        adminPassword: safeStorage.decryptString(
          Buffer.from(stored.adminPassword, "base64"),
        ),
        appPassword: safeStorage.decryptString(
          Buffer.from(stored.appPassword, "base64"),
        ),
      };
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw new Error(
          `Não foi possível carregar as credenciais locais do banco: ${error.message}`,
        );
      }
    }

    const credentials = {
      adminPassword: randomBytes(48).toString("base64url"),
      appPassword: randomBytes(48).toString("base64url"),
    };
    const temporaryPath = `${credentialsPath}.${process.pid}.tmp`;
    const stored = {
      version: 1,
      adminPassword: safeStorage
        .encryptString(credentials.adminPassword)
        .toString("base64"),
      appPassword: safeStorage
        .encryptString(credentials.appPassword)
        .toString("base64"),
    };

    await fs.mkdir(path.dirname(credentialsPath), { recursive: true });
    await fs.writeFile(temporaryPath, JSON.stringify(stored), { flag: "wx" });
    await fs.rename(temporaryPath, credentialsPath);
    return credentials;
  };

  const reservePort = () =>
    new Promise((resolve, reject) => {
      const server = net.createServer();
      server.once("error", reject);
      server.listen({ host: "127.0.0.1", port: 0, exclusive: true }, () => {
        const { port } = server.address();
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }
          resolve(port);
        });
      });
    });

  const initializeDataDirectory = async (adminPassword) => {
    await fs.mkdir(postgresData, { recursive: true });
    if (await pathExists(path.join(postgresData, "PG_VERSION"))) {
      return;
    }

    const existingFiles = await fs.readdir(postgresData);
    if (existingFiles.length > 0) {
      throw new Error(
        "O diretório do banco contém arquivos, mas não possui um cluster PostgreSQL válido. Os dados existentes foram preservados.",
      );
    }

    const passwordPath = path.join(
      app.getPath("temp"),
      `forjaria-postgres-${process.pid}.pw`,
    );
    await fs.writeFile(passwordPath, `${adminPassword}\n`, { flag: "wx" });

    try {
      await runProcess(path.join(postgresBin, "initdb.exe"), [
        "--username=postgres",
        `--pwfile=${passwordPath}`,
        "--auth-local=scram-sha-256",
        "--auth-host=scram-sha-256",
        "--encoding=UTF8",
        "--no-locale",
        `--pgdata=${postgresData}`,
      ]);
    } finally {
      await fs.rm(passwordPath, { force: true });
    }
  };

  const getRunningPort = async () => {
    const status = await runProcess(
      path.join(postgresBin, "pg_ctl.exe"),
      ["--pgdata", postgresData, "status"],
      { allowFailure: true },
    );

    if (status.code !== 0) {
      if (status.code !== 3) {
        throw new Error(status.output || "Não foi possível consultar o PostgreSQL.");
      }
      return null;
    }

    const pidFile = (await fs.readFile(
      path.join(postgresData, "postmaster.pid"),
      "utf8",
    )).split(/\r?\n/);
    const storedDataPath = path.resolve(pidFile[1] || "").toLowerCase();
    if (storedDataPath !== path.resolve(postgresData).toLowerCase()) {
      throw new Error("O processo PostgreSQL ativo não corresponde ao banco local.");
    }

    const port = Number(pidFile[3]);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error("Não foi possível identificar a porta do PostgreSQL ativo.");
    }
    return port;
  };

  const startPostgresProcess = async () => {
    const runningPort = await getRunningPort();
    if (runningPort) {
      postgresManaged = true;
      return runningPort;
    }

    const pgCtl = path.join(postgresBin, "pg_ctl.exe");
    const logPath = path.join(postgresData, "forjaria-postgresql.log");
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const port = await reservePort();
      const result = await runProcess(
        pgCtl,
        [
          "--pgdata",
          postgresData,
          "--log",
          logPath,
          "--options",
          `-h 127.0.0.1 -p ${port}`,
          "--wait",
          "--timeout",
          "60",
          "start",
        ],
        { allowFailure: true, captureOutput: false },
      );

      if (result.code === 0) {
        postgresManaged = true;
        return port;
      }

      const output = result.output || (await readFileTail(logPath));
      if (!/address already in use|only one usage|could not bind/i.test(output)) {
        throw new Error(
          output || "Não foi possível iniciar o PostgreSQL portátil.",
        );
      }
    }

    throw new Error("Não foi possível encontrar uma porta local livre para o PostgreSQL.");
  };

  const runPsql = (port, credentials, command) =>
    runProcess(
      path.join(postgresBin, "psql.exe"),
      [
        "--no-psqlrc",
        "--set=ON_ERROR_STOP=1",
        "--tuples-only",
        "--no-align",
        "--host=127.0.0.1",
        `--port=${port}`,
        "--username=postgres",
        "--dbname=postgres",
        "--command",
        command,
      ],
      {
        env: {
          ...process.env,
          PGPASSWORD: credentials.adminPassword,
          PGCONNECT_TIMEOUT: "10",
        },
        sensitiveValues: [credentials.adminPassword, credentials.appPassword],
      },
    );

  const ensureApplicationRoleAndDatabase = async (port, credentials) => {
    const roleSql = [
      "DO $forjaria_role$ BEGIN",
      `IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = '${DATABASE_USER}') THEN`,
      `CREATE ROLE ${DATABASE_USER} LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;`,
      "END IF;",
      "END $forjaria_role$;",
      `ALTER ROLE ${DATABASE_USER} WITH LOGIN PASSWORD '${credentials.appPassword}' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;`,
    ].join(" ");
    await runPsql(port, credentials, roleSql);

    const result = await runPsql(
      port,
      credentials,
      `SELECT 1 FROM pg_catalog.pg_database WHERE datname = '${DATABASE_NAME}'`,
    );
    if (result.output.trim() === "1") {
      return;
    }

    await runProcess(
      path.join(postgresBin, "createdb.exe"),
      [
        "--host=127.0.0.1",
        `--port=${port}`,
        "--username=postgres",
        `--owner=${DATABASE_USER}`,
        DATABASE_NAME,
      ],
      {
        env: {
          ...process.env,
          PGPASSWORD: credentials.adminPassword,
          PGCONNECT_TIMEOUT: "10",
        },
        sensitiveValues: [credentials.adminPassword, credentials.appPassword],
      },
    );
  };

  const start = async () => {
    const resourceRoot = getResourceRoot();
    postgresBin = path.join(resourceRoot, "bin");
    postgresData = path.join(app.getPath("userData"), "postgres-data");
    const requiredBinaries = [
      "initdb.exe",
      "postgres.exe",
      "pg_ctl.exe",
      "psql.exe",
      "createdb.exe",
      "pg_dump.exe",
    ];
    for (const binary of requiredBinaries) {
      if (!(await pathExists(path.join(postgresBin, binary)))) {
        throw new Error(
          `O binário PostgreSQL necessário não foi encontrado: ${path.join(postgresBin, binary)}`,
        );
      }
    }

    const credentials = await getCredentials();
    await initializeDataDirectory(credentials.adminPassword);
    const port = await startPostgresProcess();
    await ensureApplicationRoleAndDatabase(port, credentials);

    process.env.DB_HOST = "127.0.0.1";
    process.env.DB_PORT = String(port);
    process.env.DB_NAME = DATABASE_NAME;
    process.env.DB_USER = DATABASE_USER;
    process.env.DB_PASSWORD = credentials.appPassword;
    process.env.PG_DUMP_PATH = path.join(postgresBin, "pg_dump.exe");

    return { port };
  };

  const stop = async () => {
    if (!postgresManaged) {
      return;
    }

    await runProcess(path.join(postgresBin, "pg_ctl.exe"), [
      "--pgdata",
      postgresData,
      "--mode",
      "fast",
      "--wait",
      "--timeout",
      "60",
      "stop",
    ]);
    postgresManaged = false;
  };

  return { start, stop };
};

module.exports = createPostgresRuntime;
