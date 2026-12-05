import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import "./Settings.css";

// Credenciais temporárias no frontend; substituir pela autenticação da API.
const CREDENCIAIS_DESENVOLVIMENTO = {
  id: "admin",
  senha: "admin",
};

function Settings({ onLoginSuccess, onVoltar }) {
  const handleEntrar = async (event) => {
    event.preventDefault();
    const dados = new FormData(event.currentTarget);
    const id = String(dados.get("id") ?? "").trim();
    const senha = String(dados.get("senha") ?? "");

    if (!id || !senha.trim()) {
      await Swal.fire({
        icon: "warning",
        iconColor: "var(--color-forge-600)",
        title: "Credenciais incompletas",
        text: "Preencha o login e a senha para continuar.",
        confirmButtonText: "Entendi",
        background: "var(--bg-surface)",
        color: "var(--text-primary)",
        confirmButtonColor: "var(--accent-primary)",
        backdrop: "rgba(11, 17, 24, 0.6)",
        didOpen: (popup) => {
          Object.assign(popup.style, {
            background: "linear-gradient(145deg, #1d2935 0%, #101820 100%)",
            border: "1px solid rgba(251, 191, 36, 0.35)",
            borderRadius: "24px",
            boxShadow:
              "0 24px 80px rgba(0, 0, 0, 0.5), 0 0 32px rgba(251, 191, 36, 0.12)",
            padding: "2rem",
          });
          Object.assign(popup.querySelector(".swal2-title").style, {
            color: "#f8fafc",
            fontSize: "1.65rem",
            fontWeight: "800",
            letterSpacing: "-0.03em",
          });
          Object.assign(popup.querySelector(".swal2-html-container").style, {
            color: "#cbd5e1",
            fontSize: "1rem",
            lineHeight: "1.6",
          });
          Object.assign(popup.querySelector(".swal2-icon").style, {
            filter: "drop-shadow(0 0 14px rgba(251, 191, 36, 0.28))",
          });
          Object.assign(popup.querySelector(".swal2-confirm").style, {
            background: "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)",
            border: "0",
            borderRadius: "999px",
            boxShadow: "0 8px 22px rgba(217, 119, 6, 0.3)",
            fontWeight: "750",
            padding: "0.8rem 1.7rem",
          });
          popup.parentElement.style.backdropFilter = "blur(7px)";
        },
      });
      return;
    }

    if (
      id === CREDENCIAIS_DESENVOLVIMENTO.id &&
      senha === CREDENCIAIS_DESENVOLVIMENTO.senha
    ) {
      await Swal.fire({
        icon: "success",
        iconHtml:
          '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="width: 3.5rem; height: 3.5rem;"><path d="m14 33 12 12 25-27" fill="none" stroke="#4ade80" stroke-linecap="round" stroke-linejoin="round" stroke-width="6" /></svg>',
        iconColor: "var(--color-approved-700)",
        title: "Usuário logado com sucesso",
        text: "Acesso autorizado.",
        timer: 1800,
        timerProgressBar: true,
        showConfirmButton: false,
        background: "var(--bg-surface)",
        color: "var(--text-primary)",
        confirmButtonColor: "var(--accent-primary)",
        backdrop: "rgba(11, 17, 24, 0.6)",
        didOpen: (popup) => {
          Object.assign(popup.style, {
            background: "linear-gradient(145deg, #1d2935 0%, #101820 100%)",
            border: "1px solid rgba(74, 222, 128, 0.35)",
            borderRadius: "24px",
            boxShadow:
              "0 24px 80px rgba(0, 0, 0, 0.5), 0 0 36px rgba(34, 197, 94, 0.14)",
            padding: "2rem",
          });
          Object.assign(popup.querySelector(".swal2-title").style, {
            color: "#f8fafc",
            fontSize: "1.65rem",
            fontWeight: "800",
            letterSpacing: "-0.03em",
          });
          Object.assign(popup.querySelector(".swal2-html-container").style, {
            color: "#cbd5e1",
            fontSize: "1rem",
            lineHeight: "1.6",
          });
          Object.assign(popup.querySelector(".swal2-icon").style, {
            animation: "none",
            background: "transparent",
            border: "0",
            filter: "drop-shadow(0 0 16px rgba(34, 197, 94, 0.35))",
            height: "5em",
            width: "5em",
          });
          Object.assign(
            popup.querySelector(".swal2-timer-progress-bar").style,
            {
              background: "linear-gradient(90deg, #4ade80, #16a34a)",
              height: "4px",
            },
          );
          popup.parentElement.style.backdropFilter = "blur(7px)";
        },
      });
      onLoginSuccess();
      return;
    }

    await Swal.fire({
      icon: "error",
      iconColor: "var(--color-rejected-700)",
      title: "Acesso negado",
      text: "Login ou senha incorretos. Verifique suas credenciais.",
      confirmButtonText: "Tentar novamente",
      background: "var(--bg-surface)",
      color: "var(--text-primary)",
      confirmButtonColor: "var(--accent-primary)",
      backdrop: "rgba(11, 17, 24, 0.6)",
      didOpen: (popup) => {
        Object.assign(popup.style, {
          background: "linear-gradient(145deg, #1d2935 0%, #101820 100%)",
          border: "1px solid rgba(248, 113, 113, 0.35)",
          borderRadius: "24px",
          boxShadow:
            "0 24px 80px rgba(0, 0, 0, 0.5), 0 0 36px rgba(239, 68, 68, 0.14)",
          padding: "2rem",
        });
        Object.assign(popup.querySelector(".swal2-title").style, {
          color: "#f8fafc",
          fontSize: "1.65rem",
          fontWeight: "800",
          letterSpacing: "-0.03em",
        });
        Object.assign(popup.querySelector(".swal2-html-container").style, {
          color: "#cbd5e1",
          fontSize: "1rem",
          lineHeight: "1.6",
        });
        Object.assign(popup.querySelector(".swal2-icon").style, {
          filter: "drop-shadow(0 0 16px rgba(239, 68, 68, 0.35))",
        });
        Object.assign(popup.querySelector(".swal2-confirm").style, {
          background: "linear-gradient(135deg, #fb923c 0%, #ea580c 100%)",
          border: "0",
          borderRadius: "999px",
          boxShadow: "0 8px 22px rgba(234, 88, 12, 0.3)",
          fontWeight: "750",
          padding: "0.8rem 1.7rem",
        });
        popup.parentElement.style.backdropFilter = "blur(7px)";
      },
    });
  };

  return (
    <section className="settings" aria-labelledby="settings-title">
      <div className="settings__heading">
        <span className="settings__eyebrow">Configurações</span>
        <h2 id="settings-title">Acesso</h2>
        <p>Entre com suas credenciais para acessar as configurações.</p>
      </div>

      <form className="settings__form" onSubmit={handleEntrar}>
        <label className="settings__field">
          <span>Login</span>
          <input
            type="text"
            name="id"
            autoComplete="username"
            aria-required="true"
          />
        </label>

        <label className="settings__field">
          <span>Senha</span>
          <input
            type="password"
            name="senha"
            autoComplete="current-password"
            aria-required="true"
          />
        </label>

        <div className="settings__actions">
          <button type="submit" className="settings__enter">
            Entrar
          </button>
          <button type="button" className="settings__back" onClick={onVoltar}>
            Voltar
          </button>
        </div>
      </form>
    </section>
  );
}

export default Settings;
