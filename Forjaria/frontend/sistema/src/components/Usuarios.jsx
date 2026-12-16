import { useEffect, useState } from "react";
import { Eye, EyeOff, Settings, X } from "lucide-react";
import Swal from "./sweetAlert";
import "./Usuarios.css";

const iconeSucessoUsuario =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="width: 4.5rem; height: 4.5rem;"><path d="m15 33 11 11 24-25" fill="none" stroke="#15803d" stroke-linecap="round" stroke-linejoin="round" stroke-width="5.5" /></svg>';

// Cores dos alertas (SweetAlert2): azul padrão e vermelho para ações destrutivas.
const ALERTA_AZUL = { cor: "#1b58dd" };
const ALERTA_VERMELHO = { cor: "#c62828" };

const estilizarAlertaUsuario = (popup, { cor }) => {
  Object.assign(popup.style, {
    background: "#ffffff",
    border: "1px solid #d9e1ef",
    borderRadius: "12px",
    boxShadow: "0 20px 50px rgba(20, 33, 61, 0.22)",
    fontFamily: "var(--font-sans)",
    padding: "1.75rem 1.75rem 1.5rem",
  });
  popup.style.setProperty("--swal2-background", "#ffffff");

  const title = popup.querySelector(".swal2-title");
  if (title) {
    Object.assign(title.style, {
      color: "#14213d",
      fontFamily: "var(--font-sans)",
      fontSize: "1.35rem",
      fontWeight: "700",
      letterSpacing: "-0.015em",
    });
  }

  const message = popup.querySelector(".swal2-html-container");
  if (message) {
    Object.assign(message.style, {
      color: "#52627d",
      fontFamily: "var(--font-sans)",
      fontSize: "0.95rem",
      lineHeight: "1.6",
    });
  }

  const actions = popup.querySelector(".swal2-actions");
  if (actions) {
    actions.style.gap = "0.625rem";
  }

  const confirmButton = popup.querySelector(".swal2-confirm");
  if (confirmButton) {
    Object.assign(confirmButton.style, {
      backgroundColor: cor,
      border: "0",
      borderRadius: "6px",
      fontFamily: "var(--font-sans)",
      fontSize: "0.9rem",
      fontWeight: "600",
      padding: "0.65rem 1.5rem",
    });
  }

  const cancelButton = popup.querySelector(".swal2-cancel");
  if (cancelButton) {
    Object.assign(cancelButton.style, {
      backgroundColor: "#ffffff",
      color: "#14213d",
      border: "1px solid #b9c5db",
      borderRadius: "6px",
      fontFamily: "var(--font-sans)",
      fontSize: "0.9rem",
      fontWeight: "600",
      padding: "0.65rem 1.5rem",
    });
  }

  if (popup.parentElement) {
    popup.parentElement.style.backdropFilter = "blur(4px)";
  }
};

function Usuarios({ onSair }) {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroBackend, setErroBackend] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);
  const [erroFormulario, setErroFormulario] = useState("");
  const [diretorioPdf, setDiretorioPdf] = useState("");
  const [carregandoDiretorioPdf, setCarregandoDiretorioPdf] = useState(true);
  const [alterandoDiretorioPdf, setAlterandoDiretorioPdf] = useState(false);
  const [erroDiretorioPdf, setErroDiretorioPdf] = useState("");
  const [caminhoBanco, setCaminhoBanco] = useState("");
  const [carregandoBanco, setCarregandoBanco] = useState(true);
  const [alterandoBanco, setAlterandoBanco] = useState(false);
  const [erroBanco, setErroBanco] = useState("");

  useEffect(() => {
    let componenteAtivo = true;

    const carregarUsuarios = async () => {
      try {
        if (!window.electronAPI?.usuarios) {
          throw new Error(
            "A API de usuários está disponível apenas no Electron.",
          );
        }

        const lista = await window.electronAPI.usuarios.listar();
        if (!Array.isArray(lista)) {
          throw new Error("O backend retornou uma lista de usuários inválida.");
        }

        if (componenteAtivo) {
          setUsuarios(lista);
          setErroBackend("");
        }
      } catch (error) {
        if (componenteAtivo) {
          setErroBackend(error.message);
        }
      } finally {
        if (componenteAtivo) {
          setCarregando(false);
        }
      }
    };

    const carregarConfiguracaoPdf = async () => {
      try {
        if (!window.electronAPI?.pdf) {
          throw new Error(
            "A configuração de PDFs está disponível apenas no Electron.",
          );
        }

        const configuracao = await window.electronAPI.pdf.obterConfiguracao();
        if (typeof configuracao.directory !== "string") {
          throw new Error("O local de salvamento retornado é inválido.");
        }

        if (componenteAtivo) {
          setDiretorioPdf(configuracao.directory);
          setErroDiretorioPdf("");
        }
      } catch (error) {
        if (componenteAtivo) {
          setErroDiretorioPdf(error.message);
        }
      } finally {
        if (componenteAtivo) {
          setCarregandoDiretorioPdf(false);
        }
      }
    };

    const carregarConfiguracaoBanco = async () => {
      try {
        if (!window.electronAPI?.banco?.obterConfiguracao) {
          throw new Error("A configuração do banco não está disponível.");
        }

        const configuracao = await window.electronAPI.banco.obterConfiguracao();
        if (typeof configuracao.path !== "string") {
          throw new Error("O caminho do banco compartilhado é inválido.");
        }

        if (componenteAtivo) {
          setCaminhoBanco(configuracao.path);
        }
      } catch (error) {
        if (componenteAtivo) {
          setErroBackend(error.message);
        }
      } finally {
        if (componenteAtivo) {
          setCarregandoBanco(false);
        }
      }
    };

    carregarUsuarios();
    carregarConfiguracaoPdf();
    carregarConfiguracaoBanco();
    return () => {
      componenteAtivo = false;
    };
  }, []);

  useEffect(() => {
    if (!mostrarFormulario) return undefined;

    const aoPressionarTecla = (event) => {
      if (event.key === "Escape") {
        setMostrarFormulario(false);
        setErroFormulario("");
        setMostrarSenha(false);
        setMostrarConfirmacao(false);
      }
    };

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", aoPressionarTecla);

    return () => {
      document.body.style.overflow = overflowAnterior;
      document.removeEventListener("keydown", aoPressionarTecla);
    };
  }, [mostrarFormulario]);

  const fecharModalCadastro = () => {
    setMostrarFormulario(false);
    setErroFormulario("");
    setMostrarSenha(false);
    setMostrarConfirmacao(false);
  };

  const handleSelecionarDiretorioPdf = async () => {
    if (!window.electronAPI?.pdf) {
      setErroDiretorioPdf(
        "A configuração de PDFs está disponível apenas no Electron.",
      );
      return;
    }

    setAlterandoDiretorioPdf(true);
    try {
      const resultado = await window.electronAPI.pdf.selecionarDiretorio();
      if (!resultado.canceled) {
        setDiretorioPdf(resultado.directory);
        setErroDiretorioPdf("");
      }
    } catch (error) {
      setErroDiretorioPdf(error.message);
    } finally {
      setAlterandoDiretorioPdf(false);
    }
  };

  const handleAbrirDiretorioPdf = async () => {
    try {
      if (!window.electronAPI?.pdf) {
        throw new Error(
          "A abertura da pasta está disponível apenas no Electron.",
        );
      }

      await window.electronAPI.pdf.abrirDiretorio();
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Não foi possível abrir a pasta",
        text: error.message,
        confirmButtonText: "OK",
        background: "var(--bg-surface)",
        color: "var(--text-primary)",
        confirmButtonColor: "var(--accent-primary)",
        backdrop: "rgba(11, 17, 24, 0.6)",
        didOpen: (popup) => estilizarAlertaUsuario(popup, ALERTA_AZUL),
      });
    }
  };

  const handleAlterarLocalizacaoBanco = async () => {
    if (!window.electronAPI?.banco?.alterarLocalizacao) {
      setErroBanco(
        "A configuração do banco está disponível apenas no Electron.",
      );
      return;
    }

    setAlterandoBanco(true);
    setErroBanco("");
    try {
      const resultado = await window.electronAPI.banco.alterarLocalizacao();
      if (resultado?.canceled) return;
      if (resultado?.unchanged) {
        setCaminhoBanco(resultado.path);
        return;
      }
      if (resultado?.requiresRestart) {
        await Swal.fire({
          icon: "info",
          title: "Localização alterada",
          text: "O aplicativo será reiniciado para usar o novo banco.",
          confirmButtonText: "OK",
          background: "var(--bg-surface)",
          color: "var(--text-primary)",
          confirmButtonColor: "var(--accent-primary)",
          backdrop: "rgba(11, 17, 24, 0.6)",
          didOpen: (popup) => estilizarAlertaUsuario(popup, ALERTA_AZUL),
        });
      }
    } catch (error) {
      setErroBanco(error.message);
      await Swal.fire({
        icon: "error",
        title: "Não foi possível alterar o banco",
        text: error.message,
        confirmButtonText: "OK",
        background: "var(--bg-surface)",
        color: "var(--text-primary)",
        confirmButtonColor: "var(--accent-primary)",
        backdrop: "rgba(11, 17, 24, 0.6)",
        didOpen: (popup) => estilizarAlertaUsuario(popup, ALERTA_AZUL),
      });
    } finally {
      setAlterandoBanco(false);
    }
  };

  const handleAbrirPastaBanco = async () => {
    try {
      if (!window.electronAPI?.banco?.abrirPasta) {
        throw new Error(
          "A abertura da pasta está disponível apenas no Electron.",
        );
      }
      await window.electronAPI.banco.abrirPasta();
    } catch (error) {
      setErroBanco(error.message);
    }
  };

  const handleCadastrar = async (event) => {
    event.preventDefault();
    const formulario = event.currentTarget;
    const dados = new FormData(formulario);
    const idTexto = String(dados.get("id") ?? "").trim();
    const id = Number(idTexto);
    const nome = String(dados.get("nome") ?? "").trim();
    const senha = String(dados.get("senha") ?? "");
    const confirmarSenha = String(dados.get("confirmarSenha") ?? "");

    if (!Number.isSafeInteger(id) || id < 0 || !nome || !senha) {
      setErroFormulario("Preencha todos os campos com valores válidos.");
      return;
    }

    if (senha !== confirmarSenha) {
      setErroFormulario("As senhas não correspondem.");
      return;
    }

    if (usuarios.some((usuario) => String(usuario.id) === String(id))) {
      setErroFormulario("Este ID já está cadastrado.");
      return;
    }

    if (!window.electronAPI?.usuarios) {
      setErroFormulario(
        "A API de usuários está disponível apenas no Electron.",
      );
      return;
    }

    let usuarioCriado;
    try {
      usuarioCriado = await window.electronAPI.usuarios.cadastrar({
        id,
        nome,
        password: senha,
      });
    } catch (error) {
      setErroFormulario(error.message);
      return;
    }

    setUsuarios((listaAtual) => [...listaAtual, usuarioCriado]);
    setErroBackend("");
    formulario.reset();
    setErroFormulario("");
    setMostrarFormulario(false);
    setMostrarSenha(false);
    setMostrarConfirmacao(false);

    await Swal.fire({
      icon: "success",
      iconHtml: iconeSucessoUsuario,
      iconColor: "var(--color-approved-700)",
      title: "Usuário cadastrado",
      text: `O usuário ${nome} foi adicionado.`,
      confirmButtonText: "OK",
      background: "var(--bg-surface)",
      color: "var(--text-primary)",
      confirmButtonColor: "var(--accent-primary)",
      backdrop: "rgba(11, 17, 24, 0.6)",
      didOpen: (popup) => estilizarAlertaUsuario(popup, ALERTA_AZUL),
    });
  };

  const handleExcluir = async (usuario) => {
    const resultado = await Swal.fire({
      icon: "warning",
      iconColor: "#d97706",
      title: "Excluir usuário?",
      text: `O usuário ${usuario.nome} será removido desta lista.`,
      showCancelButton: true,
      confirmButtonText: "Excluir",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "var(--color-rejected-700)",
      cancelButtonColor: "var(--color-steel-600)",
      background: "var(--bg-surface)",
      color: "var(--text-primary)",
      backdrop: "rgba(11, 17, 24, 0.6)",
      reverseButtons: true,
      didOpen: (popup) => estilizarAlertaUsuario(popup, ALERTA_VERMELHO),
    });

    if (!resultado.isConfirmed) {
      return;
    }

    if (!window.electronAPI?.usuarios) {
      setErroBackend("A API de usuários está disponível apenas no Electron.");
      return;
    }

    try {
      await window.electronAPI.usuarios.excluir(usuario.id);
      setUsuarios((listaAtual) =>
        listaAtual.filter((item) => item.id !== usuario.id),
      );
      setErroBackend("");
    } catch (error) {
      await Swal.fire({
        icon: "error",
        iconColor: "var(--color-rejected-700)",
        title: "Não foi possível excluir",
        text: error.message,
        confirmButtonText: "OK",
        background: "var(--bg-surface)",
        color: "var(--text-primary)",
        confirmButtonColor: "var(--accent-primary)",
        backdrop: "rgba(11, 17, 24, 0.6)",
        didOpen: (popup) => estilizarAlertaUsuario(popup, ALERTA_AZUL),
      });
      return;
    }

    await Swal.fire({
      icon: "success",
      iconHtml: iconeSucessoUsuario,
      iconColor: "var(--color-approved-700)",
      title: "Usuário removido",
      confirmButtonText: "OK",
      background: "var(--bg-surface)",
      color: "var(--text-primary)",
      confirmButtonColor: "var(--accent-primary)",
      backdrop: "rgba(11, 17, 24, 0.6)",
      didOpen: (popup) => estilizarAlertaUsuario(popup, ALERTA_AZUL),
    });
  };

  return (
    <section className="users" aria-labelledby="users-title">
      <div className="users__heading">
        <div className="users__heading-title">
          <span className="users__heading-icon" aria-hidden="true">
            <Settings />
          </span>
          <div>
            <h2 id="users-title">Configurações do Sistema</h2>
            <p>
              Cadastre e remova usuários, altere localização de PDFs e local de
              banco de dados.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="users__btn users__btn--primary"
          onClick={() => {
            setMostrarFormulario(true);
            setErroFormulario("");
          }}
          aria-haspopup="dialog"
        >
          Cadastrar usuário
        </button>
      </div>

      {erroBackend && (
        <p className="users__backend-error" role="alert">
          {erroBackend}
        </p>
      )}

      <section
        className="users__settings"
        aria-labelledby="users-database-settings-title"
      >
        <div className="users__settings-copy">
          <h3 id="users-database-settings-title">Banco de dados</h3>
          <p>
            Este arquivo é compartilhado pelas contas que usam o aplicativo.
          </p>
        </div>
        <div className="users__settings-actions">
          <button
            type="button"
            className="users__btn users__btn--primary"
            onClick={handleAlterarLocalizacaoBanco}
            disabled={carregandoBanco || alterandoBanco}
          >
            {alterandoBanco
              ? "Alterando localização..."
              : "Alterar localização"}
          </button>
          <button
            type="button"
            className="users__btn users__btn--primary"
            onClick={handleAbrirPastaBanco}
            disabled={carregandoBanco}
          >
            Abrir pasta do banco
          </button>
        </div>
        <p className="users__path" role="status">
          {carregandoBanco
            ? "Carregando local do banco..."
            : `Banco: ${caminhoBanco}`}
        </p>
        {erroBanco ? (
          <p className="users__backend-error" role="alert">
            {erroBanco}
          </p>
        ) : null}
      </section>

      <section
        className="users__settings"
        aria-labelledby="users-pdf-settings-title"
      >
        <div className="users__settings-copy">
          <h3 id="users-pdf-settings-title">Local de salvamento dos PDFs</h3>
          <p>
            Esta pasta é compartilhada. Evite fazer alteração de local de
            salvamento, as subpastas são criadas automaticamente.
          </p>
        </div>
        <div className="users__settings-actions">
          <button
            type="button"
            className="users__btn users__btn--primary"
            onClick={handleSelecionarDiretorioPdf}
            disabled={carregandoDiretorioPdf || alterandoDiretorioPdf}
          >
            {alterandoDiretorioPdf
              ? "Selecionando pasta..."
              : "Alterar local de salvamento"}
          </button>
        </div>
        {erroDiretorioPdf ? (
          <p className="users__backend-error" role="alert">
            {erroDiretorioPdf}
          </p>
        ) : (
          <button
            type="button"
            className="users__path users__path--action"
            onClick={handleAbrirDiretorioPdf}
            disabled={carregandoDiretorioPdf || !diretorioPdf}
            title="Abrir a pasta de salvamento"
          >
            <span className="users__path-main">
              {carregandoDiretorioPdf
                ? "Carregando local..."
                : `Salvando em: ${diretorioPdf}`}
            </span>
            <span className="users__path-hint">
              PDFs organizados em subpastas por ano e mês.
            </span>
          </button>
        )}
      </section>

      <div className="users__table-wrapper">
        <table className="users__table">
          <caption>Auditores cadastrados</caption>
          <thead>
            <tr>
              <th scope="col">E/C Number</th>
              <th scope="col">Nome</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando && (
              <tr>
                <td className="users__empty" colSpan="3">
                  Carregando usuários...
                </td>
              </tr>
            )}
            {!carregando &&
              usuarios.map((usuario) => (
                <tr key={usuario.id}>
                  <td>
                    <span className="users__id">{usuario.id}</span>
                  </td>
                  <td>{usuario.nome}</td>
                  <td>
                    <button
                      type="button"
                      className="users__btn users__btn--danger users__btn--sm"
                      onClick={() => handleExcluir(usuario)}
                      aria-label={`Excluir usuário ${usuario.nome}`}
                    >
                      Deletar
                    </button>
                  </td>
                </tr>
              ))}
            {!carregando && !erroBackend && usuarios.length === 0 && (
              <tr>
                <td className="users__empty" colSpan="3">
                  Nenhum usuário cadastrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="users__footer">
        <button
          type="button"
          className="users__btn users__btn--primary"
          onClick={onSair}
        >
          Sair
        </button>
      </div>

      {mostrarFormulario && (
        <div
          className="users__overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              fecharModalCadastro();
            }
          }}
        >
          <div
            className="users__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="users-modal-title"
          >
            <div className="users__modal-header">
              <h3 id="users-modal-title">Cadastrar usuário</h3>
              <button
                type="button"
                className="users__modal-close"
                onClick={fecharModalCadastro}
                aria-label="Fechar cadastro"
              >
                <X aria-hidden="true" />
              </button>
            </div>

            <form className="users__form" onSubmit={handleCadastrar}>
              <label className="users__field">
                <span>ID</span>
                <input
                  type="number"
                  name="id"
                  min="0"
                  step="1"
                  required
                  autoFocus
                />
              </label>

              <label className="users__field">
                <span>Nome</span>
                <input
                  type="text"
                  name="nome"
                  autoComplete="name"
                  maxLength="50"
                  required
                />
              </label>

              <label className="users__field">
                <span>Senha</span>
                <span className="users__password-control">
                  <input
                    type={mostrarSenha ? "text" : "password"}
                    name="senha"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="users__password-toggle"
                    onClick={() => setMostrarSenha((mostrar) => !mostrar)}
                    aria-label={
                      mostrarSenha ? "Ocultar senha" : "Mostrar senha"
                    }
                  >
                    {mostrarSenha ? (
                      <EyeOff aria-hidden="true" />
                    ) : (
                      <Eye aria-hidden="true" />
                    )}
                  </button>
                </span>
              </label>

              <label className="users__field">
                <span>Digite a senha novamente</span>
                <span className="users__password-control">
                  <input
                    type={mostrarConfirmacao ? "text" : "password"}
                    name="confirmarSenha"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="users__password-toggle"
                    onClick={() => setMostrarConfirmacao((mostrar) => !mostrar)}
                    aria-label={
                      mostrarConfirmacao
                        ? "Ocultar confirmação de senha"
                        : "Mostrar confirmação de senha"
                    }
                  >
                    {mostrarConfirmacao ? (
                      <EyeOff aria-hidden="true" />
                    ) : (
                      <Eye aria-hidden="true" />
                    )}
                  </button>
                </span>
              </label>

              {erroFormulario && (
                <p className="users__form-error" role="alert">
                  {erroFormulario}
                </p>
              )}

              <div className="users__form-actions">
                <button
                  type="button"
                  className="users__btn users__btn--neutral"
                  onClick={fecharModalCadastro}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="users__btn users__btn--primary"
                  disabled={carregando}
                >
                  Salvar usuário
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default Usuarios;
