const path = require("node:path");
const fs = require("node:fs/promises");
const { execFile } = require("node:child_process");
const { randomUUID } = require("node:crypto");
const { pathToFileURL } = require("node:url");
const { promisify } = require("node:util");
const { QueryTypes, Transaction } = require("sequelize");
const {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  safeStorage,
  shell,
} = require("electron");
const createPostgresRuntime = require("./postgres-runtime");
const {
  getMachineDataDirectory,
  getPdfSettingsPath,
  getDefaultPdfDirectory,
} = require("./shared-storage");

app.setName("Forjaria");
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
}
let mainWindow;
let backendServer;
let backendUrl;
let sequelize;
let Aprovacoes;
let isQuitting = false;
let pdfSettingsWriteQueue = Promise.resolve();
let legacyMigrationReport;
const execFileAsync = promisify(execFile);
const postgresRuntime = createPostgresRuntime({ app, safeStorage });

const assertTrustedSender = (event) => {
  if (
    !mainWindow ||
    event.sender !== mainWindow.webContents ||
    event.senderFrame !== mainWindow.webContents.mainFrame
  ) {
    throw new Error("Requisição IPC não autorizada.");
  }
};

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

const getDatabaseSettingsPath = () =>
  path.join(getMachineDataDirectory(), "database-settings.json");

const getDatabasePath = async () => {
  if (!app.isPackaged) {
    const storage = path.join(app.getPath("userData"), "forjaria.sqlite");
    await fs.mkdir(path.dirname(storage), { recursive: true });
    return storage;
  }

  const machineDataDirectory = getMachineDataDirectory();
  await fs.mkdir(machineDataDirectory, { recursive: true });

  let settings;
  try {
    settings = JSON.parse(
      await fs.readFile(getDatabaseSettingsPath(), "utf8"),
    );
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw new Error(`Não foi possível carregar o local do banco: ${error.message}`);
    }

    const result = await dialog.showOpenDialog({
      title: "Escolha a pasta local compartilhada para o banco",
      defaultPath: path.dirname(machineDataDirectory),
      properties: ["openDirectory", "createDirectory"],
    });
    const baseDirectory =
      result.canceled || result.filePaths.length === 0
        ? path.dirname(machineDataDirectory)
        : result.filePaths[0];
    const dataDirectory = path.join(baseDirectory, "Forjaria");
    await assertLocalDatabaseDirectory(dataDirectory);
    await fs.mkdir(dataDirectory, { recursive: true });
    await grantSharedDatabasePermissions(dataDirectory);

    const temporaryPath = `${getDatabaseSettingsPath()}.${process.pid}.tmp`;
    const initialSettings = { version: 1, directory: dataDirectory };
    try {
      await fs.writeFile(temporaryPath, JSON.stringify(initialSettings), {
        flag: "wx",
      });
      await fs.link(temporaryPath, getDatabaseSettingsPath());
      settings = initialSettings;
    } catch (writeError) {
      if (writeError.code !== "EEXIST") {
        await fs.rm(temporaryPath, { force: true });
        throw writeError;
      }
      settings = JSON.parse(
        await fs.readFile(getDatabaseSettingsPath(), "utf8"),
      );
    } finally {
      await fs.rm(temporaryPath, { force: true });
    }
  }

  if (
    !settings ||
    settings.version !== 1 ||
    typeof settings.directory !== "string" ||
    !path.isAbsolute(settings.directory)
  ) {
    throw new Error("A configuração compartilhada do banco é inválida.");
  }

  await assertLocalDatabaseDirectory(settings.directory);
  await fs.mkdir(settings.directory, { recursive: true });
  await ensureSharedDirectoryWritable(settings.directory);
  return path.join(settings.directory, "forjaria.sqlite");
};

const assertLocalDatabaseDirectory = async (directory) => {
  if (process.platform !== "win32") return;

  const root = path.parse(path.resolve(directory)).root;
  if (!/^[a-zA-Z]:\\$/.test(root)) {
    throw new Error(
      "O banco SQLite precisa ficar em um disco local, não em um caminho de rede.",
    );
  }

  const drive = root.slice(0, 2);
  const command = [
    "$volume = Get-CimInstance Win32_LogicalDisk -Filter",
    `"DeviceID='${drive}'";`,
    "if ($null -eq $volume -or $volume.DriveType -ne 3) { exit 1 }",
  ].join(" ");

  try {
    await execFileAsync("powershell.exe", [
      "-NoLogo",
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      command,
    ]);
  } catch {
    throw new Error(
      "Escolha uma pasta em um disco local fixo. Unidades de rede não são suportadas para o arquivo SQLite.",
    );
  }
};

const grantSharedDatabasePermissions = async (directory) => {
  if (process.platform !== "win32") return;
  const icacls = path.join(
    process.env.SystemRoot || "C:\\Windows",
    "System32",
    "icacls.exe",
  );
  try {
    await execFileAsync(icacls, [
      directory,
      "/grant",
      "*S-1-5-32-545:(OI)(CI)M",
    ]);
    const databasePath = path.join(directory, "forjaria.sqlite");
    try {
      await fs.access(databasePath);
      await execFileAsync(icacls, [
        databasePath,
        "/grant",
        "*S-1-5-32-545:M",
      ]);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  } catch (error) {
    throw new Error(
      `Não foi possível conceder acesso ao banco às contas comuns do computador. Escolha uma pasta compartilhada gravável. ${error.message}`,
    );
  }
};

const ensureSharedDirectoryWritable = async (directory) => {
  const testPath = path.join(directory, `.forjaria-write-${process.pid}.tmp`);
  try {
    await fs.writeFile(testPath, "");
  } finally {
    await fs.rm(testPath, { force: true });
  }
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
    typeof aprovacao.status !== "string"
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

  const temporaryPath = `${result.filePath}.${process.pid}.${randomUUID()}.tmp`;

  try {
    await sequelize.query(
      `VACUUM INTO '${temporaryPath.replace(/'/g, "''")}'`,
    );
    await fs.rename(temporaryPath, result.filePath);
  } catch (error) {
    try {
      await fs.rm(temporaryPath, { force: true });
    } catch (cleanupError) {
      console.error(
        "Não foi possível remover o backup temporário:",
        cleanupError,
      );
    }
    throw new Error(`Não foi possível criar o backup: ${error.message}`);
  }

  return { canceled: false, filePath: result.filePath };
});

ipcMain.handle("banco:obter-configuracao", (event) => {
  assertTrustedSender(event);
  return { path: process.env.FORJARIA_DATABASE_PATH };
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
  await ensureSharedDirectoryWritable(selectedDirectory);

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

  const aprovacao = await Aprovacoes.findByPk(aprovacaoId);
  const caminhoPdf = aprovacao?.pdfPath;
  if (typeof caminhoPdf !== "string" || !path.isAbsolute(caminhoPdf)) {
    throw new Error("Esta aprovação ainda não possui um PDF compartilhado.");
  }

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
  const [updated] = await Aprovacoes.update(
    { pdfPath: caminhoPdf },
    { where: { id: dadosPdf.aprovacaoId } },
  );
  if (!updated) {
    throw new Error(
      "O PDF foi salvo, mas a aprovação não foi encontrada no banco compartilhado.",
    );
  }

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
  process.env.FORJARIA_DATABASE_PATH = await getDatabasePath();
  sequelize = require("./backend/config/database");
  const expressApp = require("./backend/app");
  const Usuarios = require("./backend/models/usuarios");
  Aprovacoes = require("./backend/models/aprovacoes");

  await sequelize.authenticate();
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
      await sequelize.query(
        'CREATE TABLE IF NOT EXISTS "__legacy_migrations" (source TEXT PRIMARY KEY, migratedAt TEXT NOT NULL, report TEXT NOT NULL)',
        { transaction },
      );
    },
  );
  await sequelize.query("PRAGMA journal_mode = WAL");

  if (app.isPackaged) {
    legacyMigrationReport = await require("./backend/migrations/import-legacy-postgres")(
      {
        app,
        postgresRuntime,
        sequelize,
        Usuarios,
        Aprovacoes,
        pdfDirectory: (await getPdfSettings()).directory,
      },
    );
  }

  backendServer = await new Promise((resolve, reject) => {
    const server = expressApp.listen(0, "127.0.0.1", () => resolve(server));
    server.once("error", reject);
  });

  const address = backendServer.address();
  backendUrl = `http://127.0.0.1:${address.port}/api`;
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
  if (!gotSingleInstanceLock) {
    return;
  }

  try {
    await startBackend();
    await createWindow();
    if (legacyMigrationReport) {
      const userChanges = legacyMigrationReport.changedUserIds
        .map(
          ({ nome, idAntigo, idNovo }) =>
            `${nome}: ${idAntigo} → ${idNovo}`,
        )
        .join("\n");
      await dialog.showMessageBox(mainWindow, {
        type: "info",
        title: "Migração concluída",
        message: "Os dados deste perfil foram importados para o banco SQLite compartilhado.",
        detail: [
          `Usuários importados: ${legacyMigrationReport.usersImported}`,
          `Usuários já existentes: ${legacyMigrationReport.usersDeduplicated}`,
          `Aprovações importadas: ${legacyMigrationReport.approvalsImported}`,
          `PDFs copiados: ${legacyMigrationReport.pdfsCopied}`,
          userChanges ? `IDs de usuário ajustados:\n${userChanges}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      });
    }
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
    .then(() => postgresRuntime.stop())
    .catch((error) => console.error("Falha ao encerrar o PostgreSQL:", error))
    .finally(() => app.quit());
});
