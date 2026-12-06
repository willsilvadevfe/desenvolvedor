const path = require("node:path");
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");
const { randomUUID } = require("node:crypto");
const { pathToFileURL } = require("node:url");
const {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  safeStorage,
  shell,
} = require("electron");
const createPostgresRuntime = require("./postgres-runtime");

app.setName("Forjaria");
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
}
let mainWindow;
let backendServer;
let backendUrl;
let sequelize;
let isQuitting = false;
let pdfSettingsWriteQueue = Promise.resolve();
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

const getPdfSettingsPath = () =>
  path.join(app.getPath("userData"), "pdf-settings.json");

const getDefaultPdfDirectory = () =>
  path.join(app.getPath("documents"), "Forjaria", "Aprovacoes");

const getPgDumpExecutable = async () => {
  if (process.env.PG_DUMP_PATH) {
    await fs.access(process.env.PG_DUMP_PATH);
    return process.env.PG_DUMP_PATH;
  }

  if (process.platform === "win32") {
    const roots = [
      ...new Set(
        [
          process.env.ProgramW6432,
          process.env.ProgramFiles,
          process.env["ProgramFiles(x86)"],
        ]
          .filter(Boolean)
          .map((directory) => path.join(directory, "PostgreSQL")),
      ),
    ];

    for (const root of roots) {
      let installations;
      try {
        installations = await fs.readdir(root, { withFileTypes: true });
      } catch (error) {
        if (error.code === "ENOENT") {
          continue;
        }
        throw error;
      }

      const versions = installations
        .filter((installation) => installation.isDirectory())
        .sort((left, right) =>
          right.name.localeCompare(left.name, undefined, { numeric: true }),
        );

      for (const version of versions) {
        const executable = path.join(root, version.name, "bin", "pg_dump.exe");
        try {
          await fs.access(executable);
          return executable;
        } catch (error) {
          if (error.code !== "ENOENT") {
            throw error;
          }
        }
      }
    }
  }

  return process.platform === "win32" ? "pg_dump.exe" : "pg_dump";
};

const executePgDump = (executable, temporaryPath) =>
  new Promise((resolve, reject) => {
    const pgDumpProcess = spawn(
      executable,
      [
        "--host",
        process.env.DB_HOST || "127.0.0.1",
        "--port",
        process.env.DB_PORT || "5432",
        "--username",
        process.env.DB_USER || "postgres",
        "--dbname",
        process.env.DB_NAME || "usuarios",
        "--format=plain",
        "--no-owner",
        "--no-privileges",
        "--no-password",
        "--file",
        temporaryPath,
      ],
      {
        env: { ...process.env, PGPASSWORD: process.env.DB_PASSWORD },
        stdio: ["ignore", "ignore", "pipe"],
        windowsHide: true,
      },
    );
    let errorOutput = "";

    pgDumpProcess.stderr.setEncoding("utf8");
    pgDumpProcess.stderr.on("data", (chunk) => {
      errorOutput = `${errorOutput}${chunk}`.slice(-4000);
    });
    pgDumpProcess.once("error", (error) => {
      if (error.code === "ENOENT") {
        reject(
          new Error(
            "pg_dump não foi encontrado. Instale as ferramentas do PostgreSQL ou configure PG_DUMP_PATH.",
          ),
        );
        return;
      }
      reject(error);
    });
    pgDumpProcess.once("close", (code, signal) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(
        new Error(
          errorOutput.trim() ||
            `pg_dump encerrou sem criar o backup (código ${code ?? signal}).`,
        ),
      );
    });
  });

const readPdfSettings = async () => {
  try {
    const settings = JSON.parse(
      await fs.readFile(getPdfSettingsPath(), "utf8"),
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
      return { directory: getDefaultPdfDirectory(), pdfs: {} };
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
    const settingsPath = getPdfSettingsPath();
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
  const [aprovacoes, settings] = await Promise.all([
    requestBackend("/aprovacoes"),
    getPdfSettings(),
  ]);
  return aprovacoes.map((aprovacao) => ({
    ...aprovacao,
    pdfDisponivel: Boolean(settings.pdfs[String(aprovacao.id)]),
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

  if (process.env.DB_PASSWORD === undefined) {
    throw new Error("A variável DB_PASSWORD não está configurada.");
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const result = await dialog.showSaveDialog(mainWindow, {
    title: "Salvar backup do banco de dados",
    defaultPath: path.join(
      app.getPath("documents"),
      `forjaria-backup-${timestamp}.sql`,
    ),
    filters: [{ name: "Backup SQL", extensions: ["sql"] }],
  });

  if (result.canceled || !result.filePath) {
    return { canceled: true };
  }

  const executable = await getPgDumpExecutable();
  const temporaryPath = `${result.filePath}.${process.pid}.${randomUUID()}.tmp`;

  try {
    await executePgDump(executable, temporaryPath);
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

  const settings = await getPdfSettings();
  const caminhoPdf = settings.pdfs[String(aprovacaoId)];
  if (typeof caminhoPdf !== "string" || !path.isAbsolute(caminhoPdf)) {
    throw new Error("Esta aprovação não possui PDF salvo neste computador.");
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
  await updatePdfSettings((current) => ({
    ...current,
    pdfs: {
      ...current.pdfs,
      [String(dadosPdf.aprovacaoId)]: caminhoPdf,
    },
  }));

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
  if (app.isPackaged) {
    await postgresRuntime.start();
  }

  sequelize = require("./backend/config/database");
  const expressApp = require("./backend/app");
  require("./backend/models/usuarios");
  require("./backend/models/aprovacoes");

  await sequelize.authenticate();
  await sequelize.sync();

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
