const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld(
  "electronAPI",
  Object.freeze({
    usuarios: Object.freeze({
      listar: () => ipcRenderer.invoke("usuarios:listar"),
      cadastrar: (usuario) =>
        ipcRenderer.invoke("usuarios:cadastrar", usuario),
      excluir: (id) => ipcRenderer.invoke("usuarios:excluir", id),
    }),
    aprovacoes: Object.freeze({
      listar: () => ipcRenderer.invoke("aprovacoes:listar"),
      registrar: (aprovacao) =>
        ipcRenderer.invoke("aprovacoes:registrar", aprovacao),
    }),
  }),
);
