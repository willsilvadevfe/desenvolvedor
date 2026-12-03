import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Swal from "sweetalert2";
import "./Usuarios.css";

function Usuarios({ onSair }) {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroBackend, setErroBackend] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);
  const [erroFormulario, setErroFormulario] = useState("");
  const [diretorioPdf, setDiretorioPdf] = useState("");
  const [carregandoDiretorioPdf, setCarregandoDiretorioPdf] =
    useState(true);
  const [alterandoDiretorioPdf, setAlterandoDiretorioPdf] = useState(false);
  const [erroDiretorioPdf, setErroDiretorioPdf] = useState("");

  useEffect(() => {
    let componenteAtivo = true;

    const carregarUsuarios = async () => {
      try {
        if (!window.electronAPI?.usuarios) {
          throw new Error("A API de usuários está disponível apenas no Electron.");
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
          throw new Error("A configuração de PDFs está disponível apenas no Electron.");
        }

        const configuracao =
          await window.electronAPI.pdf.obterConfiguracao();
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

    carregarUsuarios();
    carregarConfiguracaoPdf();
    return () => {
      componenteAtivo = false;
    };
  }, []);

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
        throw new Error("A abertura da pasta está disponível apenas no Electron.");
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
      });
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
      setErroFormulario("A API de usuários está disponível apenas no Electron.");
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
      iconColor: "var(--color-approved-700)",
      title: "Usuário cadastrado",
      text: `O usuário ${nome} foi adicionado.`,
      confirmButtonText: "OK",
      background: "var(--bg-surface)",
      color: "var(--text-primary)",
      confirmButtonColor: "var(--accent-primary)",
      backdrop: "rgba(11, 17, 24, 0.6)",
    });
  };

  const handleExcluir = async (usuario) => {
    const resultado = await Swal.fire({
      icon: "warning",
      iconColor: "var(--color-forge-600)",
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
      });
      return;
    }

    await Swal.fire({
      icon: "success",
      iconColor: "var(--color-approved-700)",
      title: "Usuário removido",
      confirmButtonText: "OK",
      background: "var(--bg-surface)",
      color: "var(--text-primary)",
      confirmButtonColor: "var(--accent-primary)",
      backdrop: "rgba(11, 17, 24, 0.6)",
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
          onClick={() => {
            setMostrarFormulario((mostrar) => !mostrar);
            setErroFormulario("");
          }}
          aria-expanded={mostrarFormulario}
        >
          {mostrarFormulario ? "Cancelar cadastro" : "Cadastrar usuário"}
        </button>
      </div>

      {erroBackend && (
        <p className="users__backend-error" role="alert">
          {erroBackend}
        </p>
      )}

      <section
        className="users__pdf-settings"
        aria-labelledby="users-pdf-settings-title"
      >
        <div className="users__pdf-settings-copy">
          <h3 id="users-pdf-settings-title">Local de salvamento dos PDFs</h3>
          <p>As subpastas do ano e do mês são criadas automaticamente.</p>
        </div>
        <button
          type="button"
          className="users__add"
          onClick={handleSelecionarDiretorioPdf}
          disabled={carregandoDiretorioPdf || alterandoDiretorioPdf}
        >
          {alterandoDiretorioPdf
            ? "Selecionando pasta..."
            : "Alterar local de salvamento"}
        </button>
        {erroDiretorioPdf ? (
          <p className="users__backend-error" role="alert">
            {erroDiretorioPdf}
          </p>
        ) : (
          <button
            type="button"
            className="users__pdf-location"
            onClick={handleAbrirDiretorioPdf}
            disabled={carregandoDiretorioPdf || !diretorioPdf}
            title="Abrir a pasta de salvamento"
          >
            <span>
              {carregandoDiretorioPdf
                ? "Carregando local..."
                : `Salvando em: ${diretorioPdf}`}
            </span>
            <span className="users__pdf-location-hint">
              PDFs organizados em subpastas por ano e mês.
            </span>
          </button>
        )}
      </section>

      {mostrarFormulario && (
        <form className="users__form" onSubmit={handleCadastrar}>
          <label className="users__field">
            <span>ID</span>
            <input type="number" name="id" min="0" step="1" required />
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
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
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
                onClick={() =>
                  setMostrarConfirmacao((mostrar) => !mostrar)
                }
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

          <button
            type="submit"
            className="users__submit"
            disabled={carregando}
          >
            Salvar usuário
          </button>
        </form>
      )}

      <div className="users__table-wrapper">
        <table className="users__table">
          <caption>Usuários cadastrados</caption>
          <thead>
            <tr>
              <th scope="col">ID</th>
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
                  <td>{usuario.id}</td>
                  <td>{usuario.nome}</td>
                  <td>
                    <button
                      type="button"
                      className="users__delete"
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
        <button type="button" className="users__logout" onClick={onSair}>
          Sair
        </button>
      </div>
    </section>
  );
}

export default Usuarios;
