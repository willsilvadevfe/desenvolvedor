import './Registro.css';

/**
 * Registro.jsx
 * Tabela de registros de aprovações/rejeições — dados virão do banco de dados.
 */

// Colunas que a tabela terá quando o banco estiver integrado
const COLUNAS = [
  'ID',
  'Data / Hora',
  'Processo',
  'Tipo',
  'Válvula',
  'Comprimento (mm)',
  'Diâmetro (mm)',
  'Visual',
  'Resultado',
  'Operador',
  'Observação',
];

function Registro({ onVoltar }) {
  return (
    <div className="registro">
      {/* Cabeçalho interno */}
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
              Histórico completo de inspeções de qualidade — integração com banco de dados em breve
            </p>
          </div>
        </div>

        <div className="registro__header-actions">
          {/* Filtros e exportação serão implementados com o banco */}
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
          <span className="registro__badge">Em desenvolvimento</span>
        </div>
      </div>

      {/* Tabela de registros */}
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
            {/* Estado vazio — sem dados até a integração */}
            <tr>
              <td colSpan={COLUNAS.length} className="registro__empty">
                <div className="registro__empty-inner">
                  <svg viewBox="0 0 64 64" fill="none" width="64" aria-hidden="true">
                    <rect x="8" y="12" width="48" height="40" rx="4"
                      stroke="var(--border-strong)" strokeWidth="2"
                      fill="var(--color-steel-50)" />
                    <line x1="8"  y1="22" x2="56" y2="22" stroke="var(--border-subtle)" strokeWidth="1.5" />
                    <line x1="8"  y1="30" x2="56" y2="30" stroke="var(--border-subtle)" strokeWidth="1.5" />
                    <line x1="8"  y1="38" x2="56" y2="38" stroke="var(--border-subtle)" strokeWidth="1.5" />
                    <line x1="20" y1="12" x2="20" y2="52" stroke="var(--border-subtle)" strokeWidth="1.5" />
                    <line x1="36" y1="12" x2="36" y2="52" stroke="var(--border-subtle)" strokeWidth="1.5" />
                    {/* Ícone de banco de dados aguardando */}
                    <circle cx="32" cy="37" r="10"
                      fill="var(--accent-primary-soft)"
                      stroke="var(--accent-primary)"
                      strokeWidth="1.5" />
                    <path d="M29 37h6M32 34v6" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  <strong>Nenhum registro encontrado</strong>
                  <p>
                    Os registros de inspeção aparecerão aqui quando o banco de dados estiver
                    conectado. Cada aprovação ou rejeição feita nos processos será armazenada
                    automaticamente.
                  </p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Rodapé da tabela com paginação (placeholder) */}
      <div className="registro__pagination">
        <span className="registro__pagination-info">0 registros encontrados</span>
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
