import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Database,
  Factory,
  FileText,
  Info,
  TriangleAlert,
  UserRound,
  XCircle,
} from "lucide-react";
import Swal from "./sweetAlert";
import "./Registro.css";

const COLUNAS = [
  "ID",
  "Data / Hora",
  "Auditor",
  "Equipamento",
  "Tipo",
  "Válvula",
  "Status",
  "PDF",
];

const APROVACOES_POR_PAGINA = 20;

function Registro({ onVoltar }) {
  const [aprovacoes, setAprovacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [backupEmAndamento, setBackupEmAndamento] = useState(false);
  const [erro, setErro] = useState("");
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);

  useEffect(() => {
    let componenteAtivo = true;

    const carregarAprovacoes = async () => {
      try {
        if (!window.electronAPI?.aprovacoes) {
          throw new Error("A API de aprovações não está disponível.");
        }

        const lista = await window.electronAPI.aprovacoes.listar();
        if (!Array.isArray(lista)) {
          throw new Error(
            "O backend retornou uma lista de aprovações inválida.",
          );
        }

        if (componenteAtivo) {
          setAprovacoes(lista);
          setErro("");
        }
      } catch (error) {
        if (componenteAtivo) {
          setErro(error.message);
        }
      } finally {
        if (componenteAtivo) {
          setCarregando(false);
        }
      }
    };

    carregarAprovacoes();
    return () => {
      componenteAtivo = false;
    };
  }, []);

  const handleAbrirPdf = async (aprovacaoId) => {
    try {
      if (!window.electronAPI?.pdf) {
        throw new Error(
          "A abertura de PDFs está disponível apenas no Electron.",
        );
      }

      await window.electronAPI.pdf.abrir(aprovacaoId);
    } catch (error) {
      setErro(error.message);
    }
  };

  const handleCriarBackup = async () => {
    setBackupEmAndamento(true);
    try {
      if (!window.electronAPI?.banco?.criarBackup) {
        throw new Error("O backup do banco está disponível apenas no Electron.");
      }

      const resultado = await window.electronAPI.banco.criarBackup();
      if (resultado?.canceled) {
        return;
      }
      if (!resultado || typeof resultado.filePath !== "string") {
        throw new Error("O backup não retornou o caminho do arquivo.");
      }

      await Swal.fire({
        icon: "success",
        iconHtml:
          '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="width: 3.5rem; height: 3.5rem;"><path d="m14 33 12 12 25-27" fill="none" stroke="#4ade80" stroke-linecap="round" stroke-linejoin="round" stroke-width="6" /></svg>',
        iconColor: "#4ade80",
        title: "Backup concluído",
        text: `Arquivo salvo em: ${resultado.filePath}`,
        confirmButtonText: "OK",
        confirmButtonColor: "#15803d",
        background: "var(--bg-surface)",
        color: "var(--text-primary)",
        backdrop: "rgba(11, 17, 24, 0.62)",
        width: "min(92vw, 36rem)",
        didOpen: (popup) => {
          Object.assign(popup.style, {
            background: "linear-gradient(145deg, #1d2935 0%, #101820 100%)",
            border: "1px solid rgba(74, 222, 128, 0.35)",
            borderRadius: "24px",
            boxShadow:
              "0 24px 80px rgba(0, 0, 0, 0.5), 0 0 36px rgba(34, 197, 94, 0.18)",
            padding: "2rem",
          });
          popup.style.setProperty("--swal2-background", "#1d2935");
          Object.assign(popup.querySelector(".swal2-title").style, {
            color: "#f8fafc",
            fontSize: "1.65rem",
            fontWeight: "750",
            letterSpacing: "-0.03em",
          });
          Object.assign(popup.querySelector(".swal2-html-container").style, {
            color: "#cbd5e1",
            fontSize: "1rem",
            lineHeight: "1.7",
            overflowWrap: "anywhere",
          });
          Object.assign(popup.querySelector(".swal2-confirm").style, {
            background: "linear-gradient(135deg, #4ade80 0%, #15803d 100%)",
            border: "0",
            borderRadius: "999px",
            boxShadow: "0 8px 22px rgba(21, 128, 61, 0.3)",
            fontWeight: "750",
            padding: "0.8rem 1.7rem",
          });
          popup.parentElement.style.backdropFilter = "blur(7px)";
        },
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        iconHtml:
          '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="width: 3.5rem; height: 3.5rem;"><circle cx="32" cy="32" r="23" fill="none" stroke="#fb7185" stroke-width="5" /><path d="m23 23 18 18m0-18L23 41" fill="none" stroke="#fb7185" stroke-linecap="round" stroke-width="5" /></svg>',
        iconColor: "#fb7185",
        title: "Falha no backup",
        text: error.message,
        confirmButtonText: "Entendi",
        confirmButtonColor: "#c2410c",
        background: "var(--bg-surface)",
        color: "var(--text-primary)",
        backdrop: "rgba(11, 17, 24, 0.62)",
        width: "min(92vw, 36rem)",
        didOpen: (popup) => {
          Object.assign(popup.style, {
            background: "linear-gradient(145deg, #1d2935 0%, #101820 100%)",
            border: "1px solid rgba(251, 113, 133, 0.4)",
            borderRadius: "24px",
            boxShadow:
              "0 24px 80px rgba(0, 0, 0, 0.5), 0 0 36px rgba(225, 29, 72, 0.2)",
            padding: "2rem",
          });
          popup.style.setProperty("--swal2-background", "#1d2935");
          Object.assign(popup.querySelector(".swal2-title").style, {
            color: "#f8fafc",
            fontSize: "1.65rem",
            fontWeight: "700",
            letterSpacing: "-0.03em",
          });
          Object.assign(popup.querySelector(".swal2-html-container").style, {
            color: "#cbd5e1",
            fontSize: "1rem",
            lineHeight: "1.7",
            overflowWrap: "anywhere",
          });
          Object.assign(popup.querySelector(".swal2-confirm").style, {
            background: "linear-gradient(135deg, #fb7185 0%, #be123c 100%)",
            border: "0",
            borderRadius: "999px",
            boxShadow: "0 8px 22px rgba(190, 18, 60, 0.3)",
            fontWeight: "750",
            padding: "0.8rem 1.7rem",
          });
          popup.parentElement.style.backdropFilter = "blur(7px)";
        },
      });
    } finally {
      setBackupEmAndamento(false);
    }
  };

  const buscaNormalizada = busca.trim().toLocaleLowerCase("pt-BR");
  const aprovacoesFiltradas = aprovacoes.filter((aprovacao) => {
    const correspondeBusca =
      !buscaNormalizada ||
      [aprovacao.id, aprovacao.auditor, aprovacao.equipamento].some((valor) =>
        String(valor ?? "")
          .toLocaleLowerCase("pt-BR")
          .includes(buscaNormalizada),
      );
    const correspondeStatus =
      !statusFiltro || aprovacao.status === statusFiltro;

    return correspondeBusca && correspondeStatus;
  });
  const totalPaginas = Math.max(
    1,
    Math.ceil(aprovacoesFiltradas.length / APROVACOES_POR_PAGINA),
  );
  const indiceInicial = (paginaAtual - 1) * APROVACOES_POR_PAGINA;
  const aprovacoesDaPagina = aprovacoesFiltradas.slice(
    indiceInicial,
    indiceInicial + APROVACOES_POR_PAGINA,
  );

  const exportarCSV = () => {
    try {
      const escaparCSV = (valor) =>
        `"${String(valor ?? "").replace(/"/g, '""')}"`;
      const linhas = [
        COLUNAS,
        ...aprovacoesFiltradas.map((aprovacao) => [
          aprovacao.id,
          new Date(aprovacao.createdAt).toLocaleString("pt-BR"),
          aprovacao.auditor,
          aprovacao.equipamento,
          aprovacao.tipo,
          aprovacao.valvula,
          aprovacao.status,
          aprovacao.status !== "Aprovado"
            ? "Não aplicável"
            : aprovacao.pdfDisponivel
              ? "Disponível"
              : "Indisponível",
        ]),
      ];
      const conteudo = `\uFEFF${linhas
        .map((linha) => linha.map(escaparCSV).join(";"))
        .join("\r\n")}`;
      const arquivo = new Blob([conteudo], {
        type: "text/csv;charset=utf-8",
      });
      const url = URL.createObjectURL(arquivo);
      const link = document.createElement("a");
      link.href = url;
      link.download = `registros-aprovacao-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setErro(`Não foi possível exportar os registros: ${error.message}`);
    }
  };

  const limparFiltros = () => {
    setBusca("");
    setStatusFiltro("");
    setPaginaAtual(1);
  };

  return (
    <div className="registro">
      <div className="registro__header">
        <div className="registro__header-left">
          <button
            type="button"
            className="registro__back"
            onClick={onVoltar}
            aria-label="Voltar para o início"
          >
            <ArrowLeft size={17} aria-hidden="true" />
          </button>
          <span className="registro__heading-icon" aria-hidden="true">
            <FileText size={23} />
          </span>
          <div>
            <h2 className="registro__title">Registros de Inspeções</h2>
            <p className="registro__subtitle">
              Histórico de aprovações e rejeições registradas.
            </p>
          </div>
        </div>

        <div className="registro__header-actions">
          <button
            type="button"
            className="registro__btn-secondary"
            onClick={() => setFiltrosAbertos((abertos) => !abertos)}
            aria-expanded={filtrosAbertos}
            aria-controls="registro-filtros"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              width="16"
              height="16"
              aria-hidden="true"
            >
              <path
                d="M3 4h18M7 8h10M11 12h2M13 16h-2M11 20h2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            Filtrar
          </button>
          <button
            type="button"
            className="registro__btn-secondary"
            onClick={exportarCSV}
            disabled={carregando || aprovacoesFiltradas.length === 0}
            title={
              aprovacoesFiltradas.length > 0
                ? "Exportar registros filtrados para CSV"
                : "Não há registros para exportar"
            }
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              width="16"
              height="16"
              aria-hidden="true"
            >
              <path
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M16 10l-4 4-4-4M12 14V4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Exportar
          </button>
          <button
            type="button"
            className="registro__btn-secondary"
            onClick={handleCriarBackup}
            disabled={backupEmAndamento}
            title="Salvar uma cópia completa do banco de dados"
          >
            <Database size={16} aria-hidden="true" />
            {backupEmAndamento ? "Criando backup..." : "Backup do banco"}
          </button>
          <span className="registro__badge">
            <CalendarDays size={16} aria-hidden="true" />
            <span>
              {carregando ? "Carregando..." : `${aprovacoes.length} registros`}
            </span>
          </span>
        </div>
      </div>

      {filtrosAbertos && (
        <form
          id="registro-filtros"
          className="registro__filters"
          aria-label="Filtros de aprovações"
          onSubmit={(event) => event.preventDefault()}
        >
          <label className="registro__filter-field">
            <span>Buscar por ID, auditor ou equipamento</span>
            <input
              type="search"
              value={busca}
              onChange={(event) => {
                setBusca(event.target.value);
                setPaginaAtual(1);
              }}
              placeholder="Ex.: 123, Maria ou Prensa 1"
            />
          </label>
          <label className="registro__filter-field registro__filter-field--status">
            <span>Status</span>
            <select
              value={statusFiltro}
              onChange={(event) => {
                setStatusFiltro(event.target.value);
                setPaginaAtual(1);
              }}
            >
              <option value="">Todos</option>
              <option value="Aprovado">Aprovado</option>
              <option value="Rejeitado">Rejeitado</option>
            </select>
          </label>
          <button
            type="button"
            className="registro__filter-clear"
            onClick={limparFiltros}
          >
            Limpar filtros
          </button>
        </form>
      )}

      {erro && (
        <p className="registro__error" role="alert">
          {erro}
        </p>
      )}

      <section className="registro__results" aria-label="Lista de registros">
        <div className="registro__table-wrapper">
          <table
            className="registro__table"
            aria-label="Registros de aprovação"
          >
            <thead>
              <tr>
                {COLUNAS.map((col) => (
                  <th key={col} scope="col" className="registro__th">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {carregando && (
                <tr>
                  <td colSpan={COLUNAS.length} className="registro__empty">
                    Carregando registros...
                  </td>
                </tr>
              )}
              {!carregando &&
                !erro &&
                aprovacoesDaPagina.map((aprovacao) => {
                  const aprovada = aprovacao.status === "Aprovado";

                  return (
                    <tr key={aprovacao.id}>
                      <td>
                        <span className="registro__id">{aprovacao.id}</span>
                      </td>
                      <td>
                        <span className="registro__cell-with-icon">
                          <CalendarDays size={16} aria-hidden="true" />
                          {new Date(aprovacao.createdAt).toLocaleString(
                            "pt-BR",
                          )}
                        </span>
                      </td>
                      <td>
                        <span className="registro__cell-with-icon">
                          <UserRound size={16} aria-hidden="true" />
                          {aprovacao.auditor}
                        </span>
                      </td>
                      <td>
                        <span className="registro__cell-with-icon">
                          <Factory size={16} aria-hidden="true" />
                          {aprovacao.equipamento}
                        </span>
                      </td>
                      <td>{aprovacao.tipo}</td>
                      <td>{aprovacao.valvula}</td>
                      <td>
                        <span
                          className={`registro__status ${
                            aprovada
                              ? "registro__status--approved"
                              : "registro__status--rejected"
                          }`}
                        >
                          {aprovada ? (
                            <CheckCircle2 size={15} aria-hidden="true" />
                          ) : (
                            <XCircle size={15} aria-hidden="true" />
                          )}
                          {aprovacao.status}
                        </span>
                      </td>
                      <td className="registro__document">
                        {aprovada ? (
                          <button
                            type="button"
                            className="registro__pdf-button"
                            onClick={() => handleAbrirPdf(aprovacao.id)}
                            disabled={!aprovacao.pdfDisponivel}
                            title={
                              aprovacao.pdfDisponivel
                                ? "Abrir PDF da aprovação"
                                : "PDF indisponível no armazenamento compartilhado"
                            }
                            aria-label={`Abrir PDF da aprovação ${aprovacao.id}`}
                          >
                            <FileText size={16} aria-hidden="true" />
                            <span>PDF</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="registro__rejection-icon"
                            onClick={() =>
                              Swal.fire({
                                title: "Motivo da rejeição",
                                text:
                                  aprovacao.observacao ||
                                  "Motivo não registrado para esta peça.",
                                confirmButtonText: "Fechar",
                                confirmButtonColor: "#b91c1c",
                                background: "var(--bg-surface)",
                                color: "var(--text-primary)",
                              })
                            }
                            title="Ver motivo da rejeição"
                            aria-label={`Ver motivo da rejeição da peça ${aprovacao.id}`}
                          >
                            <TriangleAlert
                              size={19}
                              strokeWidth={2.5}
                              aria-hidden="true"
                            />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              {!carregando && !erro && aprovacoesFiltradas.length === 0 && (
                <tr>
                  <td colSpan={COLUNAS.length} className="registro__empty">
                    {aprovacoes.length === 0
                      ? "Nenhum registro encontrado."
                      : "Nenhuma aprovação corresponde aos filtros."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="registro__pagination">
          <span className="registro__pagination-info">
            <Info size={17} aria-hidden="true" />
            <span>
              {aprovacoesFiltradas.length === 0
                ? "0 registros"
                : `Exibindo ${indiceInicial + 1}–${Math.min(
                    indiceInicial + APROVACOES_POR_PAGINA,
                    aprovacoesFiltradas.length,
                  )} de ${aprovacoesFiltradas.length} registros`}
            </span>
          </span>
          <div className="registro__pagination-controls">
            <button
              type="button"
              className="registro__page-btn"
              onClick={() => setPaginaAtual((pagina) => pagina - 1)}
              disabled={paginaAtual <= 1 || carregando}
            >
              ‹ Anterior
            </button>
            <span
              className="registro__page-current"
              aria-live="polite"
              aria-current="page"
              aria-label={`Página ${paginaAtual} de ${totalPaginas}`}
            >
              {paginaAtual}
            </span>
            <button
              type="button"
              className="registro__page-btn"
              onClick={() => setPaginaAtual((pagina) => pagina + 1)}
              disabled={paginaAtual >= totalPaginas || carregando}
            >
              Próximo ›
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Registro;
