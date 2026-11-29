import './Dashboard.css';

/**
 * Dashboard.jsx
 * Página de painéis e gráficos — dados serão integrados via API futuramente.
 */
function Dashboard({ onVoltar }) {
  // Placeholders para os dados que virão do banco de dados
  const metricas = [
    { label: 'Total de inspeções', valor: '—', cor: 'azul', icone: '📋' },
    { label: 'Aprovadas', valor: '—', cor: 'verde', icone: '✅' },
    { label: 'Rejeitadas', valor: '—', cor: 'vermelho', icone: '❌' },
    { label: 'Taxa de aprovação', valor: '—', cor: 'laranja', icone: '📊' },
  ];

  return (
    <div className="dashboard">
      {/* Cabeçalho interno */}
      <div className="dashboard__header">
        <div className="dashboard__header-left">
          <button
            type="button"
            className="dashboard__back"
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
            <h2 className="dashboard__title">Dashboard</h2>
            <p className="dashboard__subtitle">
              Visão geral das inspeções de qualidade — dados em tempo real (em breve)
            </p>
          </div>
        </div>
        <span className="dashboard__badge">Em desenvolvimento</span>
      </div>

      {/* Cards de métricas */}
      <div className="dashboard__metrics">
        {metricas.map((m) => (
          <div key={m.label} className={`dashboard__metric-card dashboard__metric-card--${m.cor}`}>
            <span className="dashboard__metric-icon">{m.icone}</span>
            <div>
              <span className="dashboard__metric-valor">{m.valor}</span>
              <span className="dashboard__metric-label">{m.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Área de gráficos — placeholders */}
      <div className="dashboard__charts">
        <div className="dashboard__chart-box">
          <div className="dashboard__chart-header">
            <h3 className="dashboard__chart-title">Inspeções por Processo</h3>
            <span className="dashboard__chart-tag">Gráfico de barras</span>
          </div>
          <div className="dashboard__chart-placeholder">
            <svg viewBox="0 0 200 100" fill="none" width="160" aria-hidden="true">
              <rect x="10"  y="60" width="22" height="40" rx="3" fill="var(--accent-primary)" fillOpacity="0.25" stroke="var(--accent-primary)" strokeWidth="1.5" />
              <rect x="42"  y="40" width="22" height="60" rx="3" fill="var(--accent-primary)" fillOpacity="0.25" stroke="var(--accent-primary)" strokeWidth="1.5" />
              <rect x="74"  y="20" width="22" height="80" rx="3" fill="var(--accent-primary)" fillOpacity="0.25" stroke="var(--accent-primary)" strokeWidth="1.5" />
              <rect x="106" y="50" width="22" height="50" rx="3" fill="var(--accent-primary)" fillOpacity="0.25" stroke="var(--accent-primary)" strokeWidth="1.5" />
              <rect x="138" y="30" width="22" height="70" rx="3" fill="var(--accent-primary)" fillOpacity="0.25" stroke="var(--accent-primary)" strokeWidth="1.5" />
              <line x1="5" y1="100" x2="195" y2="100" stroke="var(--border-strong)" strokeWidth="1.5" />
            </svg>
            <p>Os dados serão carregados quando o banco estiver conectado.</p>
          </div>
        </div>

        <div className="dashboard__chart-box">
          <div className="dashboard__chart-header">
            <h3 className="dashboard__chart-title">Aprovadas × Rejeitadas</h3>
            <span className="dashboard__chart-tag">Gráfico de rosca</span>
          </div>
          <div className="dashboard__chart-placeholder">
            <svg viewBox="0 0 100 100" fill="none" width="90" aria-hidden="true">
              <circle cx="50" cy="50" r="38" stroke="var(--accent-primary)" strokeWidth="18"
                strokeDasharray="150 90" strokeDashoffset="30" strokeOpacity="0.25" />
              <circle cx="50" cy="50" r="38" stroke="var(--color-approved-600)" strokeWidth="18"
                strokeDasharray="90 150" strokeDashoffset="-120" strokeOpacity="0.25" />
              <circle cx="50" cy="50" r="22" fill="var(--bg-surface)" />
            </svg>
            <p>Os dados serão carregados quando o banco estiver conectado.</p>
          </div>
        </div>

        <div className="dashboard__chart-box dashboard__chart-box--wide">
          <div className="dashboard__chart-header">
            <h3 className="dashboard__chart-title">Histórico de Inspeções — Últimos 30 dias</h3>
            <span className="dashboard__chart-tag">Gráfico de linha</span>
          </div>
          <div className="dashboard__chart-placeholder">
            <svg viewBox="0 0 300 80" fill="none" width="260" aria-hidden="true">
              <polyline points="10,70 50,50 90,55 130,30 170,40 210,20 250,35 290,15"
                stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round"
                strokeLinejoin="round" strokeOpacity="0.4" fill="none" />
              <polyline points="10,70 50,50 90,55 130,30 170,40 210,20 250,35 290,15 290,80 10,80"
                fill="var(--accent-primary)" fillOpacity="0.06" />
              <line x1="5" y1="78" x2="295" y2="78" stroke="var(--border-strong)" strokeWidth="1.2" />
            </svg>
            <p>Os dados serão carregados quando o banco estiver conectado.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
