import { useEffect, useState } from "react";
import { CircleX, FileText } from "lucide-react";
import "./Registro.css";

const COLUNAS = [
  'ID',
  'Data / Hora',
  'Auditor',
  'Equipamento',
  'Tipo',
  'Válvula',
  'Status',
  'PDF',
];

function Registro({ onVoltar }) {
  const [aprovacoes, setAprovacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let componenteAtivo = true;

    const carregarAprovacoes = async () => {
      try {
        if (!window.electronAPI?.aprovacoes) {
          throw new Error("A API de aprovações não está disponível.");
        }

        const lista = await window.electronAPI.aprovacoes.listar();
        if (!Array.isArray(lista)) {
          throw new Error("O backend retornou uma lista de aprovações inválida.");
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
        throw new Error("A abertura de PDFs está disponível apenas no Electron.");
      }

      await window.electronAPI.pdf.abrir(aprovacaoId);
    } catch (error) {
      setErro(error.message);
    }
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
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" width="18" height="18">
              <path d="M19 12H5M5 12L11 18M5 12L11 6"
                stroke="currentColor" strokeWidth="2.2"
                strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Voltar
          </button>
          <div>
            <h2 className="registro__title">Registros de Aprovação</h2>
            <p className="registro__subtitle">
              Histórico de aprovações e rejeições registradas.
            </p>
          </div>
        </div>

        <div className="registro__header-actions">
          <button type="button" className="registro__btn-secondary" disabled title="Disponível após integração com banco">
            <svg viewBox="0 0 24 24" fill="none" width="16" height="16" aria-hidden="true">
              <path d="M3 4h18M7 8h10M11 12h2M13 16h-2M11 20h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Filtrar
          </button>
          <button type="button" className="registro__btn-secondary" disabled title="Disponível após integração com banco">
            <svg viewBox="0 0 24 24" fill="none" width="16" height="16" aria-hidden="true">
              <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M16 10l-4 4-4-4M12 14V4"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Exportar
          </button>
          <span className="registro__badge">
            {carregando ? "Carregando..." : `${aprovacoes.length} registros`}
          </span>
        </div>
      </div>

      {erro && (
        <p className="registro__error" role="alert">
          {erro}
        </p>
      )}

      <div className="registro__table-wrapper">
        <table className="registro__table" aria-label="Registros de aprovação">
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
              aprovacoes.map((aprovacao) => (
                <tr key={aprovacao.id}>
                  <td className="registro__id">#{aprovacao.id}</td>
                  <td>{new Date(aprovacao.createdAt).toLocaleString("pt-BR")}</td>
                  <td>{aprovacao.auditor}</td>
                  <td>{aprovacao.equipamento}</td>
                  <td>{aprovacao.tipo}</td>
                  <td>{aprovacao.valvula}</td>
                  <td>
                    <span
                      className={`registro__status ${
                        aprovacao.status === "Aprovado"
                          ? "registro__status--approved"
                          : "registro__status--rejected"
                      }`}
                    >
                      {aprovacao.status}
                    </span>
                  </td>
                  <td className="registro__document">
                    {aprovacao.status === "Aprovado" ? (
                      <button
                        type="button"
                        className="registro__pdf-button"
                        onClick={() => handleAbrirPdf(aprovacao.id)}
                        disabled={!aprovacao.pdfDisponivel}
                        title={
                          aprovacao.pdfDisponivel
                            ? "Abrir PDF da aprovação"
                            : "PDF ainda não salvo neste computador"
                        }
                        aria-label={`Abrir PDF da aprovação ${aprovacao.id}`}
                      >
                        <FileText size={17} aria-hidden="true" />
                        <span>PDF</span>
                      </button>
                    ) : (
                      <span
                        className="registro__rejection-icon"
                        title="Peça rejeitada — não possui PDF"
                        role="img"
                        aria-label="Peça rejeitada, sem PDF"
                      >
                        <CircleX size={19} aria-hidden="true" />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            {!carregando && !erro && aprovacoes.length === 0 && (
              <tr>
                <td colSpan={COLUNAS.length} className="registro__empty">
                  Nenhum registro encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="registro__pagination">
        <span className="registro__pagination-info">
          {aprovacoes.length} registros encontrados
        </span>
        <div className="registro__pagination-controls">
          <button type="button" className="registro__page-btn" disabled>‹ Anterior</button>
          <span className="registro__page-current">Página 1</span>
          <button type="button" className="registro__page-btn" disabled>Próxima ›</button>
        </div>
      </div>
    </div>
  );
}

export default Registro;
