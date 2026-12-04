import { useEffect, useMemo, useRef, useState } from "react";
import "./Dashboard.css";

const TIPOS = ["V", "VS", "XV"];
const CORES_TIPO = ["#ea580c", "#2563eb", "#16a34a"];
const CORES_GRAFICO = {
  texto: "#425468",
  grade: "#ecf0f5",
  fundo: "#111923",
};

let chartLibraryPromise;

function carregarBibliotecaDeGraficos() {
  if (!chartLibraryPromise) {
    chartLibraryPromise = import("chart.js").then((biblioteca) => {
      biblioteca.Chart.register(
        biblioteca.ArcElement,
        biblioteca.CategoryScale,
        biblioteca.Filler,
        biblioteca.Legend,
        biblioteca.LineController,
        biblioteca.LineElement,
        biblioteca.LinearScale,
        biblioteca.PieController,
        biblioteca.PointElement,
        biblioteca.Tooltip,
      );
      return biblioteca.Chart;
    });
  }

  return chartLibraryPromise;
}

function Grafico({ tipo, dados, opcoes, rotulo }) {
  const canvasRef = useRef(null);
  const [erroGrafico, setErroGrafico] = useState("");

  useEffect(() => {
    let componenteAtivo = true;
    let grafico;

    carregarBibliotecaDeGraficos()
      .then((Chart) => {
        if (!componenteAtivo || !canvasRef.current) {
          return;
        }

        grafico = new Chart(canvasRef.current, {
          type: tipo,
          data: dados,
          options: opcoes,
        });
      })
      .catch((error) => {
        if (componenteAtivo) {
          setErroGrafico(`Não foi possível carregar o gráfico: ${error.message}`);
        }
      });

    return () => {
      componenteAtivo = false;
      grafico?.destroy();
    };
  }, [dados, opcoes, tipo]);

  if (erroGrafico) {
    return (
      <p className="dashboard__chart-message" role="alert">
        {erroGrafico}
      </p>
    );
  }

  return <canvas ref={canvasRef} role="img" aria-label={rotulo} />;
}

function obterContagemPorTipo(registros) {
  return TIPOS.map(
    (tipo) => registros.filter((registro) => registro.tipo === tipo).length,
  );
}

function DashboardIcon({ tipo }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {tipo === "approved" && (
        <>
          <path d="M6 3.75h8.5L19 8.25V20a1.25 1.25 0 0 1-1.25 1.25h-10A1.75 1.75 0 0 1 6 19.5v-14A1.75 1.75 0 0 1 7.75 3.75Z" />
          <path d="M14.5 4v4.5H19M9 12h6M9 15h2.5m1.5 2 1.4 1.4L18 15" />
        </>
      )}
      {tipo === "rejected" && (
        <>
          <path d="M5 5.5h8l2 2H19v11.75A1.75 1.75 0 0 1 17.25 21h-10A2.25 2.25 0 0 1 5 18.75V5.5Z" />
          <path d="M9 11h6m-6 3h2" />
          <circle cx="16.5" cy="16.5" r="3.25" />
          <path d="m15.4 15.4 2.2 2.2m0-2.2-2.2 2.2" />
        </>
      )}
      {tipo === "ranking" && (
        <>
          <path d="M4 20h16M5.5 20v-6h4v6m1-10h4v10m1-5h4v5" />
          <path d="m7.5 4 .9 1.8 2 .3-1.45 1.4.35 2L7.5 8.6l-1.8.95.35-2L4.6 6.1l2-.3L7.5 4Z" />
          <path d="m16.5 3 .65 1.3 1.45.2-1.05 1.05.25 1.45-1.3-.7-1.3.7.25-1.45-1.05-1.05 1.45-.2L16.5 3Z" />
        </>
      )}
      {tipo === "timeline" && (
        <>
          <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
          <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9h17M6.5 16l3-3 2.5 2 4-4 2 1" />
          <circle cx="16" cy="11" r=".7" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}

function Dashboard({ onVoltar }) {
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

  const estatisticas = useMemo(() => {
    const aprovadas = aprovacoes.filter(
      (registro) => registro.status === "Aprovado",
    );
    const rejeitadas = aprovacoes.filter(
      (registro) => registro.status === "Rejeitado",
    );
    const total = aprovacoes.length;
    const percentualAprovado = total
      ? Math.round((aprovadas.length / total) * 100)
      : 0;
    const percentualRejeitado = total ? 100 - percentualAprovado : 0;
    const auditoresPorNome = new Map();

    aprovacoes.forEach((registro) => {
      const nome = registro.auditor?.trim();
      if (!nome) {
        return;
      }

      const auditor = auditoresPorNome.get(nome) ?? {
        nome,
        total: 0,
        aprovadas: 0,
        rejeitadas: 0,
      };
      auditor.total += 1;
      if (registro.status === "Aprovado") {
        auditor.aprovadas += 1;
      } else if (registro.status === "Rejeitado") {
        auditor.rejeitadas += 1;
      }
      auditoresPorNome.set(nome, auditor);
    });

    const auditores = [...auditoresPorNome.values()]
      .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, "pt-BR"))
      .slice(0, 3);

    return {
      total,
      aprovadas,
      rejeitadas,
      percentualAprovado,
      percentualRejeitado,
      auditores,
    };
  }, [aprovacoes]);

  const dadosTiposAprovados = useMemo(
    () => ({
      labels: TIPOS,
      datasets: [
        {
          data: obterContagemPorTipo(estatisticas.aprovadas),
          backgroundColor: CORES_TIPO,
          borderColor: "#ffffff",
          borderWidth: 3,
          hoverOffset: 8,
        },
      ],
    }),
    [estatisticas.aprovadas],
  );

  const dadosTiposRejeitados = useMemo(
    () => ({
      labels: TIPOS,
      datasets: [
        {
          data: obterContagemPorTipo(estatisticas.rejeitadas),
          backgroundColor: CORES_TIPO,
          borderColor: "#ffffff",
          borderWidth: 3,
          hoverOffset: 8,
        },
      ],
    }),
    [estatisticas.rejeitadas],
  );

  const agora = new Date();
  const anoAtual = agora.getFullYear();
  const mesAtual = agora.getMonth();
  const quantidadeDiasNoMes = new Date(anoAtual, mesAtual + 1, 0).getDate();
  const rotuloMes = agora.toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  const rotuloMesCapitalizado =
    rotuloMes.charAt(0).toUpperCase() + rotuloMes.slice(1);

  const dadosDiarios = useMemo(() => {
    const contagemPorDia = Array(quantidadeDiasNoMes).fill(0);

    aprovacoes.forEach((registro) => {
      const data = new Date(registro.createdAt);
      if (
        !Number.isNaN(data.getTime()) &&
        data.getFullYear() === anoAtual &&
        data.getMonth() === mesAtual
      ) {
        contagemPorDia[data.getDate() - 1] += 1;
      }
    });

    return {
      labels: contagemPorDia.map((_, indice) =>
        String(indice + 1).padStart(2, "0"),
      ),
      datasets: [
        {
          label: "Inspeções",
          data: contagemPorDia,
          borderColor: "#ea580c",
          backgroundColor: "rgba(234, 88, 12, 0.12)",
          pointBackgroundColor: "#ffffff",
          pointBorderColor: "#ea580c",
          pointBorderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          fill: true,
          tension: 0.35,
        },
      ],
    };
  }, [aprovacoes, anoAtual, mesAtual, quantidadeDiasNoMes]);

  const opcoesDistribuicao = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: CORES_GRAFICO.texto,
            usePointStyle: true,
            pointStyle: "circle",
            padding: 20,
            font: { family: "Inter, Segoe UI, sans-serif", size: 12 },
          },
        },
        tooltip: {
          backgroundColor: CORES_GRAFICO.fundo,
          padding: 12,
          callbacks: {
            label: (context) => ` ${context.label}: ${context.parsed} peças`,
          },
        },
      },
    }),
    [],
  );

  const opcoesLinha = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: "index" },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: CORES_GRAFICO.fundo,
          padding: 12,
          callbacks: {
            label: (context) => ` ${context.parsed.y} inspeções`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: CORES_GRAFICO.texto,
            autoSkip: false,
            maxRotation: 0,
            font: { family: "Inter, Segoe UI, sans-serif", size: 10 },
          },
          title: {
            display: true,
            text: "Dia do mês",
            color: CORES_GRAFICO.texto,
            font: { family: "Inter, Segoe UI, sans-serif", size: 11 },
          },
        },
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0,
            stepSize: 1,
            color: CORES_GRAFICO.texto,
          },
          grid: { color: CORES_GRAFICO.grade },
        },
      },
    }),
    [],
  );

  const dadosDisponiveis = !carregando && !erro;

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <div className="dashboard__header-left">
          <button
            type="button"
            className="dashboard__back"
            onClick={onVoltar}
            aria-label="Voltar para o início"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              width="18"
              height="18"
            >
              <path
                d="M19 12H5M5 12L11 18M5 12L11 6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Voltar
          </button>
          <div>
            <h2 className="dashboard__title">Dashboard de qualidade</h2>
            <p className="dashboard__subtitle">
              Indicadores e tendências das inspeções registradas.
            </p>
          </div>
        </div>
        <span className="dashboard__badge">
          {carregando
            ? "Carregando dados..."
            : erro
              ? "Dados indisponíveis"
              : `${estatisticas.total} inspeções registradas`}
        </span>
      </div>

      {erro && (
        <p className="dashboard__error" role="alert">
          {erro}
        </p>
      )}

      <section className="dashboard__metrics" aria-label="Indicadores gerais">
        <article className="dashboard__metric-card dashboard__metric-card--azul">
          <div>
            <span className="dashboard__metric-valor">
              {dadosDisponiveis ? estatisticas.total : "—"}
            </span>
            <span className="dashboard__metric-label">Total de inspeções</span>
          </div>
        </article>

        <article className="dashboard__metric-card dashboard__metric-card--verde">
          <div>
            <span className="dashboard__metric-valor">
              {dadosDisponiveis ? estatisticas.aprovadas.length : "—"}
            </span>
            <span className="dashboard__metric-label">Peças aprovadas</span>
          </div>
        </article>

        <article className="dashboard__metric-card dashboard__metric-card--vermelho">
          <div>
            <span className="dashboard__metric-valor">
              {dadosDisponiveis ? estatisticas.rejeitadas.length : "—"}
            </span>
            <span className="dashboard__metric-label">Peças rejeitadas</span>
          </div>
        </article>

        <article className="dashboard__metric-card dashboard__metric-card--laranja">
          <div className="dashboard__metric-rates">
            <span className="dashboard__metric-label">Índice de decisões</span>
            <div className="dashboard__rate-pair">
              <span className="dashboard__rate dashboard__rate--approved">
                {dadosDisponiveis
                  ? `${estatisticas.percentualAprovado}% aprovadas`
                  : "—"}
              </span>
              <span className="dashboard__rate dashboard__rate--rejected">
                {dadosDisponiveis
                  ? `${estatisticas.percentualRejeitado}% rejeitadas`
                  : "—"}
              </span>
            </div>
          </div>
        </article>
      </section>

      <section className="dashboard__charts" aria-label="Gráficos de inspeção">
        <article className="dashboard__chart-box dashboard__chart-box--approved">
          <div className="dashboard__chart-header">
            <div className="dashboard__chart-heading">
              <span className="dashboard__chart-icon dashboard__chart-icon--approved">
                <DashboardIcon tipo="approved" />
              </span>
              <div>
                <h3 className="dashboard__chart-title">Tipos aprovados</h3>
                <p className="dashboard__chart-description">
                  Distribuição por tipo de válvula
                </p>
              </div>
            </div>
            <span className="dashboard__chart-tag">Por tipo</span>
          </div>
          <div className="dashboard__pie-chart">
            {carregando ? (
              <p className="dashboard__chart-message">Carregando gráfico...</p>
            ) : estatisticas.aprovadas.length === 0 ? (
              <p className="dashboard__chart-message">
                Ainda não há peças aprovadas.
              </p>
            ) : (
              <Grafico
                tipo="pie"
                dados={dadosTiposAprovados}
                opcoes={opcoesDistribuicao}
                rotulo="Distribuição dos tipos de peças aprovadas"
              />
            )}
          </div>
        </article>

        <article className="dashboard__chart-box dashboard__chart-box--rejected">
          <div className="dashboard__chart-header">
            <div className="dashboard__chart-heading">
              <span className="dashboard__chart-icon dashboard__chart-icon--rejected">
                <DashboardIcon tipo="rejected" />
              </span>
              <div>
                <h3 className="dashboard__chart-title">Tipos rejeitados</h3>
                <p className="dashboard__chart-description">
                  Distribuição por tipo de válvula
                </p>
              </div>
            </div>
            <span className="dashboard__chart-tag">Por tipo</span>
          </div>
          <div className="dashboard__pie-chart">
            {carregando ? (
              <p className="dashboard__chart-message">Carregando gráfico...</p>
            ) : estatisticas.rejeitadas.length === 0 ? (
              <p className="dashboard__chart-message">
                Ainda não há peças rejeitadas.
              </p>
            ) : (
              <Grafico
                tipo="pie"
                dados={dadosTiposRejeitados}
                opcoes={opcoesDistribuicao}
                rotulo="Distribuição dos tipos de peças rejeitadas"
              />
            )}
          </div>
        </article>

        <article className="dashboard__chart-box dashboard__chart-box--ranking">
          <div className="dashboard__chart-header">
            <div className="dashboard__chart-heading">
              <span className="dashboard__chart-icon dashboard__chart-icon--ranking">
                <DashboardIcon tipo="ranking" />
              </span>
              <div>
                <h3 className="dashboard__chart-title">Auditores em destaque</h3>
                <p className="dashboard__chart-description">
                  Top 3 por quantidade de registros
                </p>
              </div>
            </div>
            <span className="dashboard__chart-tag">Ranking</span>
          </div>
          <div className="dashboard__ranking">
            {carregando ? (
              <p className="dashboard__chart-message">Carregando ranking...</p>
            ) : estatisticas.auditores.length === 0 ? (
              <p className="dashboard__chart-message">
                Ainda não há registros de auditores.
              </p>
            ) : (
              estatisticas.auditores.map((auditor, indice) => (
                <div className="dashboard__auditor-row" key={auditor.nome}>
                  <span
                    className={`dashboard__rank dashboard__rank--${indice + 1}`}
                    aria-label={`Posição ${indice + 1}`}
                  >
                    {String(indice + 1).padStart(2, "0")}
                  </span>
                  <div className="dashboard__auditor-info">
                    <strong>{auditor.nome}</strong>
                    <span>
                      <span className="dashboard__auditor-approved">
                        {auditor.aprovadas} aprovadas
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="dashboard__auditor-rejected">
                        {auditor.rejeitadas} rejeitadas
                      </span>
                    </span>
                  </div>
                  <span className="dashboard__auditor-total">
                    {auditor.total}
                    <small> registros</small>
                  </span>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="dashboard__chart-box dashboard__chart-box--wide">
          <div className="dashboard__chart-header">
            <div className="dashboard__chart-heading">
              <span className="dashboard__chart-icon dashboard__chart-icon--timeline">
                <DashboardIcon tipo="timeline" />
              </span>
              <div>
                <h3 className="dashboard__chart-title">
                  Inspeções por dia
                </h3>
                <p className="dashboard__chart-description">
                  Volume diário durante {rotuloMesCapitalizado}
                </p>
              </div>
            </div>
            <span className="dashboard__chart-tag">
              {quantidadeDiasNoMes} dias
            </span>
          </div>
          <div className="dashboard__line-scroll">
            <div className="dashboard__line-chart">
              {carregando ? (
                <p className="dashboard__chart-message">
                  Carregando histórico...
                </p>
              ) : (
                <Grafico
                  tipo="line"
                  dados={dadosDiarios}
                  opcoes={opcoesLinha}
                  rotulo={`Inspeções realizadas em cada dia de ${rotuloMesCapitalizado}`}
                />
              )}
            </div>
          </div>
          {!carregando && (
            <p className="dashboard__chart-footnote">
              Dias sem inspeções são exibidos com valor zero.
            </p>
          )}
        </article>
      </section>
    </div>
  );
}

export default Dashboard;
