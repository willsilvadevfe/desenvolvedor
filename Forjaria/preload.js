const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld(
  "electronAPI",
  Object.freeze({
    app: Object.freeze({
      sair: () => ipcRenderer.invoke("app:sair"),
      abrirGithub: () => ipcRenderer.invoke("app:abrir-github"),
    }),
    usuarios: Object.freeze({
      listar: () => ipcRenderer.invoke("usuarios:listar"),
      cadastrar: (usuario) =>
        ipcRenderer.invoke("usuarios:cadastrar", usuario),
      excluir: (id) => ipcRenderer.invoke("usuarios:excluir", id),
      obterPrimeiroAcesso: () =>
        ipcRenderer.invoke("usuarios:primeiro-acesso"),
      configurarPrimeiroAcesso: (usuario) =>
        ipcRenderer.invoke("usuarios:configurar-primeiro-acesso", usuario),
      autenticar: (credenciais) =>
        ipcRenderer.invoke("usuarios:autenticar", credenciais),
    }),
    aprovacoes: Object.freeze({
      listar: () => ipcRenderer.invoke("aprovacoes:listar"),
      registrar: (aprovacao) =>
        ipcRenderer.invoke("aprovacoes:registrar", aprovacao),
    }),
    banco: Object.freeze({
      criarBackup: () => ipcRenderer.invoke("banco:criar-backup"),
      obterConfiguracao: () =>
        ipcRenderer.invoke("banco:obter-configuracao"),
      alterarLocalizacao: () =>
        ipcRenderer.invoke("banco:alterar-localizacao"),
      abrirPasta: () => ipcRenderer.invoke("banco:abrir-pasta"),
    }),
    pdf: Object.freeze({
      obterConfiguracao: () => ipcRenderer.invoke("pdf:configuracao"),
      selecionarDiretorio: () =>
        ipcRenderer.invoke("pdf:selecionar-diretorio"),
      abrirDiretorio: () => ipcRenderer.invoke("pdf:abrir-diretorio"),
      abrir: (aprovacaoId) => ipcRenderer.invoke("pdf:abrir", aprovacaoId),
      salvarEImprimir: (dadosPdf) =>
        ipcRenderer.invoke("pdf:salvar-e-imprimir", dadosPdf),
    }),
  }),
);
