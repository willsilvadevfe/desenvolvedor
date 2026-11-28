import { useState } from "react";
import Swal from "sweetalert2";
import "./Usuarios.css";

function Usuarios({ onSair }) {
  const [usuarios, setUsuarios] = useState([
    { id: "admin", login: "admin" },
  ]);

  const handleCadastrar = async () => {
    const resultado = await Swal.fire({
      title: "Cadastrar usuário",
      html: `
        <input id="novo-usuario-id" class="swal2-input" placeholder="ID">
        <input id="novo-usuario-senha" class="swal2-input" type="password" placeholder="Senha">
      `,
      confirmButtonText: "Cadastrar",
      cancelButtonText: "Cancelar",
      showCancelButton: true,
      focusConfirm: false,
      preConfirm: () => {
        const popup = Swal.getPopup();
        const login = popup.querySelector("#novo-usuario-id").value.trim();
        const senha = popup.querySelector("#novo-usuario-senha").value;

        if (!login || !senha) {
          Swal.showValidationMessage("Preencha o ID e a senha.");
          return undefined;
        }

        if (usuarios.some((usuario) => usuario.login === login)) {
          Swal.showValidationMessage("Este ID já está cadastrado.");
          return undefined;
        }

        return { login, senha };
      },
    });

    if (!resultado.isConfirmed || !resultado.value) {
      return;
    }

    setUsuarios((listaAtual) => [
      ...listaAtual,
      {
        id: resultado.value.login,
        login: resultado.value.login,
        senha: resultado.value.senha,
      },
    ]);

    await Swal.fire({
      icon: "success",
      title: "Usuário cadastrado",
      text: `O usuário ${resultado.value.login} foi adicionado.`,
      confirmButtonText: "OK",
    });
  };

  const handleExcluir = async (login) => {
    const resultado = await Swal.fire({
      icon: "warning",
      title: "Excluir usuário?",
      text: `O usuário ${login} será removido desta lista.`,
      showCancelButton: true,
      confirmButtonText: "Excluir",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "var(--color-rejected-700)",
    });

    if (!resultado.isConfirmed) {
      return;
    }

    setUsuarios((listaAtual) =>
      listaAtual.filter((usuario) => usuario.login !== login),
    );

    await Swal.fire({
      icon: "success",
      title: "Usuário removido",
      confirmButtonText: "OK",
    });
  };

  return (
    <section className="users" aria-labelledby="users-title">
      <div className="users__heading">
        <div>
          <span className="users__eyebrow">Administração</span>
          <h2 id="users-title">Usuários</h2>
          <p>Cadastre e remova usuários do sistema.</p>
        </div>
        <button
          type="button"
          className="users__add"
          onClick={handleCadastrar}
        >
          Cadastrar usuário
        </button>
      </div>

      {usuarios.length > 0 ? (
        <ul className="users__list">
          {usuarios.map((usuario) => (
            <li className="users__item" key={usuario.id}>
              <span className="users__login">{usuario.login}</span>
              <button
                type="button"
                className="users__delete"
                onClick={() => handleExcluir(usuario.login)}
                aria-label={`Excluir usuário ${usuario.login}`}
              >
                Deletar
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="users__empty">Nenhum usuário cadastrado.</p>
      )}

      <div className="users__footer">
        <button type="button" className="users__logout" onClick={onSair}>
          Sair
        </button>
      </div>
    </section>
  );
}

export default Usuarios;
