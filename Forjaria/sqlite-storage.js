const fs = require("node:fs/promises");
const path = require("node:path");

const CONFIG_FILE_NAME = "forjaria-config.json";
const DATABASE_FILE_NAME = "database.sqlite";

const getConfigDirectory = (app) => {
  if (
    typeof process.env.PORTABLE_EXECUTABLE_DIR === "string" &&
    path.isAbsolute(process.env.PORTABLE_EXECUTABLE_DIR)
  ) {
    return path.resolve(process.env.PORTABLE_EXECUTABLE_DIR);
  }

  if (app?.isPackaged) {
    return path.dirname(process.execPath);
  }

  return path.resolve(__dirname);
};

const getConfigPath = (app) =>
  path.join(getConfigDirectory(app), CONFIG_FILE_NAME);

const validateDirectory = async (directory, { create = false } = {}) => {
  if (typeof directory !== "string" || !path.isAbsolute(directory)) {
    throw new Error("Selecione uma pasta usando um caminho absoluto.");
  }

  const absoluteDirectory = path.resolve(directory);
  if (create) {
    await fs.mkdir(absoluteDirectory, { recursive: true });
  }

  let stats;
  try {
    stats = await fs.stat(absoluteDirectory);
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new Error(`A pasta selecionada não existe: ${absoluteDirectory}`);
    }
    throw new Error(
      `Não foi possível acessar a pasta selecionada: ${absoluteDirectory}. ${error.message}`,
    );
  }
  if (!stats.isDirectory()) {
    throw new Error(
      `O local selecionado não é uma pasta: ${absoluteDirectory}`,
    );
  }

  const testPath = path.join(
    absoluteDirectory,
    `.forjaria-write-${process.pid}-${Date.now()}.tmp`,
  );
  try {
    await fs.writeFile(testPath, "");
  } catch (error) {
    throw new Error(
      `Sem permissão de leitura e gravação na pasta: ${absoluteDirectory}. ${error.message}`,
    );
  } finally {
    await fs.rm(testPath, { force: true }).catch(() => undefined);
  }

  return absoluteDirectory;
};

const readDatabaseConfig = async (app) => {
  const configPath = getConfigPath(app);
  let raw;
  try {
    raw = await fs.readFile(configPath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw new Error(
      `Não foi possível ler a configuração compartilhada do banco: ${error.message}`,
    );
  }

  let config;
  try {
    config = JSON.parse(raw);
  } catch {
    throw new Error(
      "O arquivo forjaria-config.json possui formato inválido.",
    );
  }
  if (
    !config ||
    typeof config.databasePath !== "string" ||
    !path.isAbsolute(config.databasePath)
  ) {
    throw new Error("A configuração compartilhada do banco é inválida.");
  }

  return {
    ...config,
    databasePath: path.resolve(config.databasePath),
    configPath,
  };
};

const saveDatabaseConfig = async (app, databasePath) => {
  if (typeof databasePath !== "string" || !path.isAbsolute(databasePath)) {
    throw new Error("O caminho do banco a ser configurado é inválido.");
  }

  const absoluteDatabasePath = path.resolve(databasePath);
  await validateDirectory(path.dirname(absoluteDatabasePath), { create: true });

  const configPath = getConfigPath(app);
  await validateDirectory(path.dirname(configPath), { create: true });
  const temporaryPath = `${configPath}.${process.pid}.tmp`;
  await fs.writeFile(
    temporaryPath,
    `${JSON.stringify({ databasePath: absoluteDatabasePath }, null, 2)}\n`,
    { flag: "w" },
  );
  try {
    await fs.rename(temporaryPath, configPath);
  } catch (error) {
    if (error.code === "EEXIST" || error.code === "EPERM") {
      await fs.copyFile(temporaryPath, configPath);
      await fs.rm(temporaryPath, { force: true });
    } else {
      await fs.rm(temporaryPath, { force: true }).catch(() => undefined);
      throw error;
    }
  }

  return absoluteDatabasePath;
};

module.exports = {
  CONFIG_FILE_NAME,
  DATABASE_FILE_NAME,
  getConfigDirectory,
  getConfigPath,
  validateDirectory,
  readDatabaseConfig,
  saveDatabaseConfig,
};
