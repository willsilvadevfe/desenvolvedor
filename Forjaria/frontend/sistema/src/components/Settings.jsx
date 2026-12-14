import { useEffect, useState } from "react";
import Swal from "./sweetAlert";
import "./Settings.css";

function Settings({ onLoginSuccess, onVoltar }) {
  const [configurandoPrimeiroAcesso, setConfigurandoPrimeiroAcesso] =
    useState(false);
  const [carregandoConfiguracao, setCarregandoConfiguracao] = useState(true);
  const [erroConfiguracao, setErroConfiguracao] = useState("");
  const [processando, setProcessando] = useState(false);

  useEffect(() => {
    let componenteAtivo = true;

    const verificarConfiguracao = async () => {
      try {
        if (!window.electronAPI?.usuarios) {
          throw new Error("A autenticação está disponível apenas no Electron.");
        }

        const resultado =
          await window.electronAPI.usuarios.obterPrimeiroAcesso();
        if (typeof resultado.configurado !== "boolean") {
          throw new Error("O estado da configuração inicial é inválido.");
        }

        if (componenteAtivo) {
          setConfigurandoPrimeiroAcesso(!resultado.configurado);
          setErroConfiguracao("");
        }
      } catch (error) {
        if (componenteAtivo) {
          setErroConfiguracao(error.message);
        }
      } finally {
        if (componenteAtivo) {
          setCarregandoConfiguracao(false);
        }
      }
    };

    verificarConfiguracao();
    return () => {
      componenteAtivo = false;
    };
  }, []);

  const mostrarAlerta = (icon, title, text) =>
    Swal.fire({
      icon,
      iconColor:
        icon === "success"
          ? "var(--color-approved-700)"
          : icon === "warning"
            ? "var(--color-warning-600)"
            : "var(--color-rejected-700)",
      title,
      text,
      confirmButtonText: "OK",
      background: "var(--bg-surface)",
      color: "var(--text-primary)",
      confirmButtonColor: "var(--accent-primary)",
      backdrop: "rgba(11, 17, 24, 0.6)",
    });

  const handleEntrar = async (event) => {
    event.preventDefault();
    const dados = new FormData(event.currentTarget);
    const idTexto = String(dados.get("id") ?? "").trim();
    const id = Number(idTexto);
    const senha = String(dados.get("senha") ?? "");

    if (!Number.isSafeInteger(id) || id < 0 || !senha) {
      await mostrarAlerta(
        "warning",
        "Credenciais incompletas",
        "Informe um ID de usuário válido e a senha.",
      );
      return;
    }

    setProcessando(true);
    let acessoConcedido = false;
    try {
      await window.electronAPI.usuarios.autenticar({ id, password: senha });
      await mostrarAlerta(
        "success",
        "Usuário autenticado",
        "Acesso autorizado.",
      );
      onLoginSuccess();
      acessoConcedido = true;
    } catch {
      await mostrarAlerta(
        "warning",
        "Acesso negado",
        "Login ou Senha incorretos, tente novamente.",
      );
    } finally {
      if (!acessoConcedido) {
        setProcessando(false);
      }
    }
  };

  const handleConfigurarPrimeiroAcesso = async (event) => {
    event.preventDefault();
    const dados = new FormData(event.currentTarget);
    const idTexto = String(dados.get("id") ?? "").trim();
    const id = Number(idTexto);
    const nome = String(dados.get("nome") ?? "").trim();
    const senha = String(dados.get("senha") ?? "");
    const confirmarSenha = String(dados.get("confirmarSenha") ?? "");

    if (!Number.isSafeInteger(id) || id < 0 || !nome || !senha) {
      await mostrarAlerta(
        "warning",
        "Dados incompletos",
        "Preencha todos os campos com valores válidos.",
      );
      return;
    }

    if (nome.length > 50 || senha !== confirmarSenha) {
      await mostrarAlerta(
        "warning",
        "Não foi possível continuar",
        nome.length > 50
          ? "O nome deve ter no máximo 50 caracteres."
          : "As senhas não correspondem.",
      );
      return;
    }

    setProcessando(true);
    let acessoConcedido = false;
    try {
      await window.electronAPI.usuarios.configurarPrimeiroAcesso({
        id,
        nome,
        password: senha,
      });
      await mostrarAlerta(
        "success",
        "Administrador configurado",
        "O primeiro usuário foi criado com sucesso.",
      );
      onLoginSuccess();
      acessoConcedido = true;
    } catch (error) {
      await mostrarAlerta("error", "Não foi possível configurar", error.message);
    } finally {
      if (!acessoConcedido) {
        setProcessando(false);
      }
    }
  };

  if (carregandoConfiguracao) {
    return (
      <section className="settings" aria-labelledby="settings-title">
        <div className="settings__heading">
          <span className="settings__eyebrow">Configurações</span>
          <h2 id="settings-title">Acesso</h2>
          <p>Verificando a configuração do sistema...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="settings" aria-labelledby="settings-title">
      <div className="settings__heading">
        <span className="settings__eyebrow">Configurações</span>
        <h2 id="settings-title">
          {configurandoPrimeiroAcesso ? "Configurar primeiro acesso" : "Acesso"}
        </h2>
        <p>
          {erroConfiguracao ||
            (configurandoPrimeiroAcesso
              ? "Crie o primeiro usuário administrador do sistema."
              : "Entre com seu ID de usuário e senha para continuar.")}
        </p>
      </div>

      {erroConfiguracao ? (
        <div className="settings__actions">
          <button type="button" className="settings__back" onClick={onVoltar}>
            Voltar
          </button>
        </div>
      ) : (
        <form
          className="settings__form"
          onSubmit={
            configurandoPrimeiroAcesso
              ? handleConfigurarPrimeiroAcesso
              : handleEntrar
          }
        >
          <label className="settings__field">
            <span>ID do usuário</span>
            <input
              type="number"
              name="id"
              min="0"
              step="1"
              autoComplete="username"
              required
            />
          </label>

          {configurandoPrimeiroAcesso && (
            <label className="settings__field">
              <span>Nome</span>
              <input
                type="text"
                name="nome"
                maxLength="50"
                autoComplete="name"
                required
              />
            </label>
          )}

          <label className="settings__field">
            <span>Senha</span>
            <input
              type="password"
              name="senha"
              autoComplete={
                configurandoPrimeiroAcesso ? "new-password" : "current-password"
              }
              required
            />
          </label>

          {configurandoPrimeiroAcesso && (
            <label className="settings__field">
              <span>Digite a senha novamente</span>
              <input
                type="password"
                name="confirmarSenha"
                autoComplete="new-password"
                required
              />
            </label>
          )}

          <div className="settings__actions">
            <button
              type="submit"
              className="settings__enter"
              disabled={processando}
            >
              {processando
                ? "Aguarde..."
                : configurandoPrimeiroAcesso
                  ? "Criar administrador"
                  : "Entrar"}
            </button>
            <button
              type="button"
              className="settings__back"
              onClick={onVoltar}
              disabled={processando}
            >
              Voltar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export default Settings;
