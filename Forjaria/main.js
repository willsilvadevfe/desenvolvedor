const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { app, BrowserWindow, dialog, ipcMain } = require("electron");

let mainWindow;
let backendServer;
let backendUrl;
let sequelize;
let isQuitting = false;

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

ipcMain.handle("aprovacoes:listar", (event) => {
  assertTrustedSender(event);
  return requestBackend("/aprovacoes");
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

const startBackend = async () => {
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
  const rendererFile = pathToFileURL(
    path.join(__dirname, "frontend", "sistema", "dist", "index.html"),
  ).href;

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 800,
    minHeight: 600,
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
