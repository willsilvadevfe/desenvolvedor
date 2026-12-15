const path = require("node:path");
const fs = require("node:fs/promises");
const { pathToFileURL } = require("node:url");
const { Sequelize, QueryTypes, Transaction } = require("sequelize");
const {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  shell,
} = require("electron");
const {
  getMachineDataDirectory,
  getPdfSettingsPath,
  getDefaultPdfDirectory,
} = require("./shared-storage");
const {
  DATABASE_FILE_NAME,
  getConfigPath,
  validateDirectory,
  readDatabaseConfig,
  saveDatabaseConfig,
} = require("./sqlite-storage");

app.setName("Forjaria");
let mainWindow;
let backendServer;
let backendUrl;
let sequelize;
let Aprovacoes;
let isQuitting = false;
let isBackendLeader = false;
let pdfSettingsWriteQueue = Promise.resolve();
const LOCAL_BACKEND_PORT = 31871;
const GITHUB_REPOSITORY_URL =
  "https://github.com/willsilvadevfe/desenvolvedor";

const assertTrustedSender = (event) => {
  if (
    !mainWindow ||
    event.sender !== mainWindow.webContents ||
    event.senderFrame !== mainWindow.webContents.mainFrame
  ) {
    throw new Error("Requisição IPC não autorizada.");
  }
};

ipcMain.handle("app:sair", (event) => {
  assertTrustedSender(event);
  app.quit();
});

ipcMain.handle("app:abrir-github", (event) => {
  assertTrustedSender(event);
  return shell.openExternal(GITHUB_REPOSITORY_URL);
});

const requestBackend = async (endpoint, options) => {
  if (!backendUrl) {
    throw new Error("O servidor local ainda não está disponível.");
  }

  const response = await fetch(`${backendUrl}${endpoint}`, options);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.mensagem || "Falha na comunicação com o backend.");
  }

  return result;
};

const validateDatabaseFile = async (databasePath) => {
  try {
    await fs.access(databasePath);
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new Error(
        `O banco configurado não foi encontrado: ${databasePath}`,
      );
    }
    throw new Error(
      `Não foi possível acessar o banco SQLite: ${databasePath}. ${error.message}`,
    );
  }

  const checkSequelize = new Sequelize({
    dialect: "sqlite",
    storage: databasePath,
    logging: false,
  });
  try {
    await checkSequelize.authenticate();
    await checkSequelize.query("PRAGMA foreign_keys = ON");
    await checkSequelize.query("PRAGMA busy_timeout = 15000");
    const result = await checkSequelize.query("PRAGMA integrity_check", {
      type: QueryTypes.SELECT,
    });
    if (!result.length || result[0].integrity_check !== "ok") {
      throw new Error(
        `O banco SQLite está corrompido: ${databasePath}`,
      );
    }
  } catch (error) {
    if (/corrompido|não foi encontrado|não foi possível acessar/i.test(error.message)) {
      throw error;
    }
    throw new Error(
      `Não foi possível abrir o banco SQLite. Ele pode estar bloqueado ou corrompido: ${databasePath}. ${error.message}`,
    );
  } finally {
    await checkSequelize.close();
  }
};

const selectInitialDatabase = async () => {
  const selection = await dialog.showOpenDialog({
    title: "Configuração do banco de dados",
    message:
      "Selecione a pasta onde deseja armazenar os dados do Sistema Forjaria. Essa localização será utilizada nas próximas execuções.",
    buttonLabel: "Selecionar pasta",
    properties: ["openDirectory", "createDirectory"],
  });

  if (selection.canceled || selection.filePaths.length === 0) {
    throw new Error("A pasta do banco de dados não foi selecionada.");
  }

  const directory = await validateDirectory(selection.filePaths[0], {
    create: true,
  });
  return path.join(directory, DATABASE_FILE_NAME);
};

const createConsistentBackup = async (databasePath) => {
  const directory = path.dirname(databasePath);
  const backupDirectory = path.join(directory, "backups");
  await fs.mkdir(backupDirectory, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = path.join(
    backupDirectory,
    `forjaria-${timestamp}.sqlite`,
  );
  const temporaryPath = `${backupPath}.${process.pid}.tmp`;
  await sequelize.query(
    `VACUUM INTO '${temporaryPath.replace(/'/g, "''")}'`,
  );
  await validateDatabaseFile(temporaryPath);
  await fs.rename(temporaryPath, backupPath);
  return backupPath;
};

const readPdfSettings = async () => {
  try {
    const settings = JSON.parse(
      await fs.readFile(getPdfSettingsPath(app), "utf8"),
    );
    if (
      !settings ||
      typeof settings !== "object" ||
      typeof settings.directory !== "string" ||
      !path.isAbsolute(settings.directory) ||
      (settings.pdfs !== undefined &&
        (!settings.pdfs ||
          typeof settings.pdfs !== "object" ||
          Array.isArray(settings.pdfs)))
    ) {
      throw new Error(
        "O arquivo de configurações de PDF possui dados inválidos.",
      );
    }

    return {
      directory: settings.directory,
      pdfs: settings.pdfs || {},
    };
  } catch (error) {
    if (error.code === "ENOENT") {
      return { directory: getDefaultPdfDirectory(app), pdfs: {} };
    }
    throw new Error(
      `Não foi possível carregar as configurações de PDF: ${error.message}`,
    );
  }
};

const updatePdfSettings = (update) => {
  const write = pdfSettingsWriteQueue.then(async () => {
    const currentSettings = await readPdfSettings();
    const nextSettings = update(currentSettings);
    const settingsPath = getPdfSettingsPath(app);
    const temporaryPath = `${settingsPath}.${process.pid}.tmp`;

    await fs.mkdir(path.dirname(settingsPath), { recursive: true });
    await fs.writeFile(temporaryPath, JSON.stringify(nextSettings, null, 2));
    await fs.rename(temporaryPath, settingsPath);
    return nextSettings;
  });

  pdfSettingsWriteQueue = write.then(
    () => undefined,
    () => undefined,
  );
  return write;
};

const getPdfSettings = async () => {
  await pdfSettingsWriteQueue;
  return readPdfSettings();
};

ipcMain.handle("usuarios:listar", (event) => {
  assertTrustedSender(event);
  return requestBackend("/usuarios");
});

ipcMain.handle("usuarios:cadastrar", (event, usuario) => {
  assertTrustedSender(event);

  if (
    !usuario ||
    !Number.isSafeInteger(usuario.id) ||
    usuario.id < 0 ||
    typeof usuario.nome !== "string" ||
    typeof usuario.password !== "string"
  ) {
    throw new Error("Dados do usuário inválidos.");
  }

  return requestBackend("/usuarios", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(usuario),
  });
});

ipcMain.handle("usuarios:excluir", (event, id) => {
  assertTrustedSender(event);

  if (!Number.isSafeInteger(id) || id < 0) {
    throw new Error("ID do usuário inválido.");
  }

  return requestBackend(`/usuarios/${id}`, { method: "DELETE" });
});

ipcMain.handle("usuarios:primeiro-acesso", (event) => {
  assertTrustedSender(event);
  return requestBackend("/usuarios/primeiro-acesso");
});

ipcMain.handle("usuarios:configurar-primeiro-acesso", (event, usuario) => {
  assertTrustedSender(event);

  if (
    !usuario ||
    !Number.isSafeInteger(usuario.id) ||
    usuario.id < 0 ||
    typeof usuario.nome !== "string" ||
    typeof usuario.password !== "string"
  ) {
    throw new Error("Dados do administrador inicial inválidos.");
  }

  return requestBackend("/usuarios/primeiro-acesso", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(usuario),
  });
});

ipcMain.handle("usuarios:autenticar", (event, credenciais) => {
  assertTrustedSender(event);

  if (
    !credenciais ||
    !Number.isSafeInteger(credenciais.id) ||
    credenciais.id < 0 ||
    typeof credenciais.password !== "string"
  ) {
    throw new Error("Credenciais inválidas.");
  }

  return requestBackend("/usuarios/autenticar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credenciais),
  });
});

ipcMain.handle("aprovacoes:listar", async (event) => {
  assertTrustedSender(event);
  const aprovacoes = await requestBackend("/aprovacoes");
  return aprovacoes.map(({ pdfPath, ...aprovacao }) => ({
    ...aprovacao,
    pdfDisponivel: Boolean(pdfPath),
  }));
});

ipcMain.handle("aprovacoes:registrar", (event, aprovacao) => {
  assertTrustedSender(event);

  if (
    !aprovacao ||
    typeof aprovacao.login !== "string" ||
    typeof aprovacao.password !== "string" ||
    typeof aprovacao.equipamento !== "string" ||
    typeof aprovacao.tipo !== "string" ||
    !Number.isSafeInteger(aprovacao.valvula) ||
    typeof aprovacao.status !== "string" ||
    (aprovacao.status === "Rejeitado" &&
      (typeof aprovacao.observacao !== "string" ||
        !aprovacao.observacao.trim()))
  ) {
    throw new Error("Dados da aprovação inválidos.");
  }

  return requestBackend("/aprovacoes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(aprovacao),
  });
});

ipcMain.handle("banco:criar-backup", async (event) => {
  assertTrustedSender(event);

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const result = await dialog.showSaveDialog(mainWindow, {
    title: "Salvar backup do banco SQLite",
    defaultPath: path.join(
      app.getPath("documents"),
      `forjaria-backup-${timestamp}.sqlite`,
    ),
    filters: [{ name: "Banco SQLite", extensions: ["sqlite", "db"] }],
  });

  if (result.canceled || !result.filePath) {
    return { canceled: true };
  }

  return requestBackend("/banco/backup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ destination: result.filePath }),
  });
});

ipcMain.handle("banco:obter-configuracao", (event) => {
  assertTrustedSender(event);
  return { path: process.env.FORJARIA_DATABASE_PATH };
});

ipcMain.handle("banco:abrir-pasta", async (event) => {
  assertTrustedSender(event);
  const databasePath = process.env.FORJARIA_DATABASE_PATH;
  if (typeof databasePath !== "string" || !path.isAbsolute(databasePath)) {
    throw new Error("A localização atual do banco é inválida.");
  }
  await fs.mkdir(path.dirname(databasePath), { recursive: true });
  const error = await shell.openPath(path.dirname(databasePath));
  if (error) {
    throw new Error(`Não foi possível abrir a pasta do banco: ${error}`);
  }
});

ipcMain.handle("banco:alterar-localizacao", async (event) => {
  assertTrustedSender(event);
  if (!isBackendLeader || !sequelize) {
    throw new Error(
      "Esta alteração deve ser feita na instância que está executando o backend. Feche as outras janelas e tente novamente.",
    );
  }

  const selection = await dialog.showOpenDialog(mainWindow, {
    title: "Alterar localização do banco",
    buttonLabel: "Usar esta pasta",
    properties: ["openDirectory", "createDirectory"],
  });
  if (selection.canceled || selection.filePaths.length === 0) {
    return { canceled: true };
  }

  const directory = await validateDirectory(selection.filePaths[0], {
    create: true,
  });
  const destinationPath = path.join(directory, DATABASE_FILE_NAME);
  const currentPath = process.env.FORJARIA_DATABASE_PATH;

  if (path.resolve(destinationPath) === path.resolve(currentPath)) {
    return { canceled: false, unchanged: true, path: currentPath };
  }

  const currentBackupPath = await createConsistentBackup(currentPath);

  let destinationExists = true;
  try {
    await fs.access(destinationPath);
  } catch (error) {
    if (error.code === "ENOENT") {
      destinationExists = false;
    } else {
      throw new Error(
        `Não foi possível verificar o banco de destino: ${error.message}`,
      );
    }
  }

  if (destinationExists) {
    const confirmation = await dialog.showMessageBox(mainWindow, {
      type: "warning",
      title: "Banco existente",
      message: "Já existe um banco SQLite nesta pasta.",
      detail: "Deseja utilizar este banco existente?",
      buttons: ["Usar este banco", "Cancelar"],
      defaultId: 1,
      cancelId: 1,
    });
    if (confirmation.response !== 0) {
      return { canceled: true };
    }
    await validateDatabaseFile(destinationPath);
  } else {
    const choice = await dialog.showMessageBox(mainWindow, {
      type: "question",
      title: "Novo banco",
      message: "Não existe um banco SQLite nesta pasta.",
      detail: "Como deseja continuar?",
      buttons: [
        "Migrar o banco atual",
        "Iniciar banco vazio",
        "Cancelar",
      ],
      defaultId: 0,
      cancelId: 2,
    });
    if (choice.response === 2) {
      return { canceled: true };
    }

    if (choice.response === 0) {
      await fs.copyFile(currentBackupPath, destinationPath);
      await validateDatabaseFile(destinationPath);
    } else {
      const emptyDatabase = new Sequelize({
        dialect: "sqlite",
        storage: destinationPath,
        logging: false,
      });
      try {
        await emptyDatabase.authenticate();
        await emptyDatabase.query("PRAGMA foreign_keys = ON");
        await emptyDatabase.query("PRAGMA busy_timeout = 15000");
      } finally {
        await emptyDatabase.close();
      }
      await validateDatabaseFile(destinationPath);
    }
  }

  await saveDatabaseConfig(app, destinationPath);

  if (backendServer) {
    await new Promise((resolve, reject) => {
      backendServer.close((error) => (error ? reject(error) : resolve()));
    });
    backendServer = null;
  }
  await sequelize.close();
  sequelize = null;

  app.relaunch();
  app.exit(0);
  return { canceled: false, path: destinationPath, requiresRestart: true };
});

ipcMain.handle("pdf:configuracao", async (event) => {
  assertTrustedSender(event);
  const { directory } = await getPdfSettings();
  return { directory };
});

ipcMain.handle("pdf:selecionar-diretorio", async (event) => {
  assertTrustedSender(event);
  const settings = await getPdfSettings();
  const currentPathExists = await fs
    .stat(settings.directory)
    .then((stats) => stats.isDirectory())
    .catch((error) => {
      if (error.code === "ENOENT") {
        return false;
      }
      throw error;
    });
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Escolher local para salvar os PDFs",
    defaultPath: currentPathExists
      ? settings.directory
      : app.getPath("documents"),
    properties: ["openDirectory", "createDirectory"],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true, directory: settings.directory };
  }

  const selectedDirectory = result.filePaths[0];
  const selectedStats = await fs.stat(selectedDirectory);
  if (!selectedStats.isDirectory()) {
    throw new Error("O local selecionado não é uma pasta.");
  }
  await validateDirectory(selectedDirectory, { create: true });

  const updatedSettings = await updatePdfSettings((current) => ({
    ...current,
    directory: selectedDirectory,
  }));
  return { canceled: false, directory: updatedSettings.directory };
});

ipcMain.handle("pdf:abrir-diretorio", async (event) => {
  assertTrustedSender(event);
  const { directory } = await getPdfSettings();
  await fs.mkdir(directory, { recursive: true });
  const error = await shell.openPath(directory);
  if (error) {
    throw new Error(`Não foi possível abrir a pasta: ${error}`);
  }
});

ipcMain.handle("pdf:abrir", async (event, aprovacaoId) => {
  assertTrustedSender(event);
  if (!Number.isSafeInteger(aprovacaoId) || aprovacaoId < 1) {
    throw new Error("ID de aprovação inválido.");
  }

  const { pdfPath: caminhoPdf } = await requestBackend(
    `/aprovacoes/${aprovacaoId}/pdf`,
  );

  await fs.access(caminhoPdf);
  const error = await shell.openPath(caminhoPdf);
  if (error) {
    throw new Error(`Não foi possível abrir o PDF: ${error}`);
  }
});

ipcMain.handle("pdf:salvar-e-imprimir", async (event, dadosPdf) => {
  assertTrustedSender(event);

  if (
    !dadosPdf ||
    !Number.isSafeInteger(dadosPdf.aprovacaoId) ||
    dadosPdf.aprovacaoId < 1 ||
    typeof dadosPdf.nomeArquivo !== "string" ||
    !/^[a-zA-Z0-9._-]+\.pdf$/i.test(dadosPdf.nomeArquivo)
  ) {
    throw new Error("Dados do arquivo PDF inválidos.");
  }

  const settings = await getPdfSettings();
  const agora = new Date();
  const ano = String(agora.getFullYear());
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const diretorioPdf = path.join(settings.directory, ano, mes);
  await fs.mkdir(diretorioPdf, { recursive: true });

  const caminhoPdf = path.join(diretorioPdf, dadosPdf.nomeArquivo);
  const conteudoPdf = await event.sender.printToPDF({
    printBackground: true,
    landscape: true,
    pageSize: "A4",
    marginsType: 0,
  });
  await fs.writeFile(caminhoPdf, conteudoPdf);
  await requestBackend(
    `/aprovacoes/${dadosPdf.aprovacaoId}/pdf`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pdfPath: caminhoPdf }),
    },
  );

  const resultadoImpressao = await new Promise((resolve) => {
    event.sender.print(
      { silent: false, printBackground: true, landscape: true, pageSize: "A4" },
      (success, failureReason) => resolve({ success, failureReason }),
    );
  });

  return {
    caminho: caminhoPdf,
    impresso: resultadoImpressao.success,
    erroImpressao: resultadoImpressao.failureReason || "",
  };
});

const startBackend = async () => {
  let databaseConfig = await readDatabaseConfig(app);
  let databasePath;

  if (!databaseConfig) {
    databasePath = await selectInitialDatabase();
    process.env.FORJARIA_DATABASE_PATH = databasePath;
  } else {
    databasePath = databaseConfig.databasePath;
    await validateDirectory(path.dirname(databasePath), { create: false });

    try {
      await fs.access(databasePath);
    } catch (error) {
      if (error.code === "ENOENT") {
        throw new Error(
          `O banco configurado anteriormente não foi encontrado: ${databasePath}. Nenhum banco vazio foi criado.`,
        );
      }
      throw new Error(
        `Não foi possível acessar o banco configurado: ${databasePath}. ${error.message}`,
      );
    }

    await validateDatabaseFile(databasePath);
    process.env.FORJARIA_DATABASE_PATH = databasePath;
  }

  const existingBackendUrl = `http://127.0.0.1:${LOCAL_BACKEND_PORT}`;
  try {
    const existingResponse = await fetch(`${existingBackendUrl}/health`);
    if (existingResponse.ok) {
      const health = await existingResponse.json();
      if (health.service === "forjaria-backend") {
        if (
          typeof health.databasePath !== "string" ||
          path.resolve(health.databasePath) !== path.resolve(databasePath)
        ) {
          throw new Error(
            "Existe outro processo usando uma localização diferente do banco. Feche todas as instâncias do aplicativo antes de continuar.",
          );
        }
        backendUrl = `${existingBackendUrl}/api`;
        return;
      }
    }
  } catch {
    // No backend from another process is active; this process will start it.
  }

  isBackendLeader = true;
  sequelize = require("./backend/config/database");
  const expressApp = require("./backend/app");
  const Usuarios = require("./backend/models/usuarios");
  Aprovacoes = require("./backend/models/aprovacoes");

  await sequelize.authenticate();
  await sequelize.query("PRAGMA foreign_keys = ON");
  await sequelize.query("PRAGMA busy_timeout = 15000");
  await sequelize.query("PRAGMA journal_mode = DELETE");
  await sequelize.transaction(
    { type: Transaction.TYPES.IMMEDIATE },
    async (transaction) => {
      await sequelize.sync({ transaction });
      const approvalColumns = await sequelize.query(
        "PRAGMA table_info('aprovacoes')",
        { type: QueryTypes.SELECT, transaction },
      );
      if (!approvalColumns.some((column) => column.name === "pdfPath")) {
        await sequelize.query(
          'ALTER TABLE "aprovacoes" ADD COLUMN "pdfPath" TEXT',
          { transaction },
        );
      }
      if (!approvalColumns.some((column) => column.name === "observacao")) {
        await sequelize.query(
          'ALTER TABLE "aprovacoes" ADD COLUMN "observacao" TEXT',
          { transaction },
        );
      }
      await sequelize.query(
        'CREATE TABLE IF NOT EXISTS "__legacy_migrations" (source TEXT PRIMARY KEY, migratedAt TEXT NOT NULL, report TEXT NOT NULL)',
        { transaction },
      );
    },
  );

  await validateDatabaseFile(databasePath);
  if (!databaseConfig) {
    await saveDatabaseConfig(app, databasePath);
  }

  backendServer = await new Promise((resolve, reject) => {
    const server = expressApp.listen(
      LOCAL_BACKEND_PORT,
      "127.0.0.1",
      () => resolve(server),
    );
    server.once("error", reject);
  });

  backendUrl = `${existingBackendUrl}/api`;
};

const createWindow = async () => {
  const rendererUrl = process.env.VITE_DEV_SERVER_URL;
  const appIcon = app.isPackaged
    ? path.join(process.resourcesPath, "app.ico")
    : path.join(
        __dirname,
        "frontend",
        "sistema",
        "public",
        "favicon.ico",
      );
  const rendererFile = pathToFileURL(
    path.join(__dirname, "frontend", "sistema", "dist", "index.html"),
  ).href;

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 800,
    minHeight: 600,
    icon: appIcon,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  mainWindow.webContents.on("will-navigate", (event, navigationUrl) => {
    const requestedUrl = new URL(navigationUrl);
    if (rendererUrl) {
      if (requestedUrl.origin !== new URL(rendererUrl).origin) {
        event.preventDefault();
      }
      return;
    }

    requestedUrl.hash = "";
    if (requestedUrl.href !== rendererFile) {
      event.preventDefault();
    }
  });

  if (rendererUrl) {
    await mainWindow.loadURL(rendererUrl);
    return;
  }

  await mainWindow.loadFile(
    path.join(__dirname, "frontend", "sistema", "dist", "index.html"),
  );
};

app.whenReady().then(async () => {
  try {
    await startBackend();
    await createWindow();
  } catch (error) {
    console.error("Falha ao iniciar o aplicativo:", error);
    dialog.showErrorBox(
      "Falha ao iniciar",
      `Não foi possível iniciar o backend ou abrir a interface.\n\n${error.message}`,
    );
    app.quit();
  }
});

app.on("second-instance", () => {
  if (!mainWindow) {
    return;
  }
  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }
  mainWindow.focus();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow().catch((error) => {
      console.error("Falha ao abrir a janela:", error);
      dialog.showErrorBox("Falha ao abrir", error.message);
    });
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", (event) => {
  if (isQuitting) {
    return;
  }

  event.preventDefault();
  isQuitting = true;

  const closeServer = backendServer
    ? new Promise((resolve, reject) => {
        backendServer.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      })
    : Promise.resolve();

  const closeDatabase = sequelize ? sequelize.close() : Promise.resolve();

  Promise.all([closeServer, closeDatabase])
    .catch((error) => console.error("Falha ao encerrar o backend:", error))
    .finally(() => app.quit());
});
