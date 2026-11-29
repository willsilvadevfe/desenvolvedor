import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import "./Settings.css";

// Credenciais temporárias no frontend; substituir pela autenticação da API.
const CREDENCIAIS_DESENVOLVIMENTO = {
  id: "admin",
  senha: "Wvrs5521@",
};

const ALERTA_CONFIG = {
  background: "#ffffff",
  color: "#111923",
  confirmButtonColor: "#ea580c",
  backdrop: "rgba(11, 17, 24, 0.6)",
};

function Settings({ onLoginSuccess, onVoltar }) {
  const handleEntrar = async (event) => {
    event.preventDefault();
    const dados = new FormData(event.currentTarget);
    const id = String(dados.get("id") ?? "").trim();
    const senha = String(dados.get("senha") ?? "");

    if (!id || !senha.trim()) {
      await Swal.fire({
        ...ALERTA_CONFIG,
        icon: "warning",
        title: "Credenciais incompletas",
        text: "Preencha o login e a senha para continuar.",
        confirmButtonText: "Entendi",
      });
      return;
    }

    if (
      id === CREDENCIAIS_DESENVOLVIMENTO.id &&
      senha === CREDENCIAIS_DESENVOLVIMENTO.senha
    ) {
      await Swal.fire({
        ...ALERTA_CONFIG,
        icon: "success",
        title: "Login realizado",
        text: "Acesso autorizado.",
        confirmButtonText: "Continuar",
      });
      onLoginSuccess();
      return;
    }

    await Swal.fire({
      ...ALERTA_CONFIG,
      icon: "error",
      title: "Acesso negado",
      text: "Login ou senha incorretos. Verifique suas credenciais.",
      confirmButtonText: "Tentar novamente",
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
          <button
            type="button"
            className="settings__back"
            onClick={onVoltar}
          >
            Voltar
          </button>
        </div>
      </form>
    </section>
  );
}

export default Settings;
