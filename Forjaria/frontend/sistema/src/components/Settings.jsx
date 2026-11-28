import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import "./Settings.css";

// Credenciais temporárias no frontend; substituir pela autenticação da API.
const CREDENCIAIS_DESENVOLVIMENTO = {
  id: "admin",
  senha: "Wvrs5521@",
};

function Settings({ onLoginSuccess, onVoltar }) {
  const handleEntrar = async (event) => {
    event.preventDefault();
    const dados = new FormData(event.currentTarget);
    const id = dados.get("id");
    const senha = dados.get("senha");

    if (
      id === CREDENCIAIS_DESENVOLVIMENTO.id &&
      senha === CREDENCIAIS_DESENVOLVIMENTO.senha
    ) {
      await Swal.fire({
        icon: "success",
        title: "Login realizado",
        text: "Acesso autorizado.",
        confirmButtonText: "Continuar",
      });
      onLoginSuccess();
      return;
    }

    await Swal.fire({
      icon: "error",
      title: "Acesso negado",
      text: "ID ou senha inválidos.",
      confirmButtonText: "Tentar novamente",
    });
  };

  return (
    <section className="settings" aria-labelledby="settings-title">
      <div className="settings__heading">
        <span className="settings__eyebrow">Configurações</span>
        <h2 id="settings-title">Acesso</h2>
        <p>Informe suas credenciais.</p>
      </div>

      <form className="settings__form" onSubmit={handleEntrar}>
        <label className="settings__field">
          <span>ID</span>
          <input type="text" name="id" autoComplete="username" required />
        </label>

        <label className="settings__field">
          <span>Senha</span>
          <input
            type="password"
            name="senha"
            autoComplete="current-password"
            required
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
