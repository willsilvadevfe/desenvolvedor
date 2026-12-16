import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  PieChart,
  TrendingUp,
  Trophy,
  UserRound,
  XCircle,
} from "lucide-react";
import "./Dashboard.css";

const CORES = {
  aprovada: "#15803d",
  aprovadaSuave: "#dcfce7",
  rejeitada: "#b91c1c",
  rejeitadaSuave: "#fee2e2",
  azul: "#1b58dd",
  azulHover: "#1548b8",
  azulSuave: "#eef3fd",
  texto: "#425468",
  grade: "#ecf0f5",
  tooltip: "#111923",
};

let chartLibraryPromise;

function carregarBibliotecaDeGraficos() {
  if (!chartLibraryPromise) {
    chartLibraryPromise = import("chart.js").then((biblioteca) => {
      biblioteca.Chart.register(
        biblioteca.ArcElement,
        biblioteca.BarController,
        biblioteca.BarElement,
        biblioteca.CategoryScale,
        biblioteca.DoughnutController,
        biblioteca.Filler,
        biblioteca.Legend,
        biblioteca.LineController,
        biblioteca.LineElement,
        biblioteca.LinearScale,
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
          setErroGrafico(
            `Não foi possível carregar o gráfico: ${error.message}`,
          );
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

function obterData(registro) {
  const data = new Date(registro.createdAt);
  return Number.isNaN(data.getTime()) ? null : data;
}

function obterChaveDia(data) {
  return `${data.getFullYear()}-${data.getMonth()}-${data.getDate()}`;
}

function obterChaveMes(data) {
  return `${data.getFullYear()}-${data.getMonth()}`;
}

function formatarDataCurta(valor) {
  const data = obterData({ createdAt: valor });
  if (!data) {
    return "Data indisponível";
  }

  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function obterIniciais(nome) {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toLocaleUpperCase("pt-BR"))
    .join("");
}

function Dashboard({ onVoltar }) {
  const periodoDropdownRef = useRef(null);
  const periodoSummaryRef = useRef(null);
  const periodoOpcaoRefs = useRef([]);
  const [aprovacoes, setAprovacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [periodo, setPeriodo] = useState("30");
  const [agora] = useState(() => new Date());

  useEffect(() => {
    const fecharAoClicarFora = (event) => {
      if (
        periodoDropdownRef.current &&
        !periodoDropdownRef.current.contains(event.target)
      ) {
        periodoDropdownRef.current.open = false;
      }
    };

    document.addEventListener("pointerdown", fecharAoClicarFora);
    return () =>
      document.removeEventListener("pointerdown", fecharAoClicarFora);
  }, []);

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

  const aprovacoesDoPeriodo = useMemo(() => {
    if (periodo === "all") {
      return aprovacoes;
    }

    const inicio = new Date(agora);
    inicio.setDate(inicio.getDate() - Number(periodo) + 1);
    inicio.setHours(0, 0, 0, 0);

    return aprovacoes.filter((registro) => {
      const data = obterData(registro);
      return data && data >= inicio && data <= agora;
    });
  }, [aprovacoes, periodo, agora]);

  const estatisticas = useMemo(() => {
    const aprovadas = aprovacoesDoPeriodo.filter(
      (registro) => registro.status === "Aprovado",
    );
    const rejeitadas = aprovacoesDoPeriodo.filter(
      (registro) => registro.status === "Rejeitado",
    );
    const decisoes = aprovadas.length + rejeitadas.length;
    const auditoresPorNome = new Map();

    aprovacoesDoPeriodo.forEach((registro) => {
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
      .sort(
        (a, b) => b.total - a.total || a.nome.localeCompare(b.nome, "pt-BR"),
      )
      .slice(0, 3);

    const recentes = [...aprovacoesDoPeriodo]
      .filter((registro) => obterData(registro))
      .sort((a, b) => obterData(b).getTime() - obterData(a).getTime())
      .slice(0, 4);

    return {
      total: aprovacoesDoPeriodo.length,
      aprovadas,
      rejeitadas,
      percentualAprovado: decisoes
        ? Math.round((aprovadas.length / decisoes) * 100)
        : 0,
      percentualRejeitado: decisoes
        ? 100 - Math.round((aprovadas.length / decisoes) * 100)
        : 0,
      auditores,
      recentes,
    };
  }, [aprovacoesDoPeriodo]);

  const dadosResultado = useMemo(
    () => ({
      labels: ["Aprovadas", "Reprovadas"],
      datasets: [
        {
          data: [estatisticas.aprovadas.length, estatisticas.rejeitadas.length],
          backgroundColor: [CORES.azul, "#cbd5e1"],
          borderColor: "#ffffff",
          borderWidth: 4,
          hoverOffset: 6,
        },
      ],
    }),
    [estatisticas.aprovadas.length, estatisticas.rejeitadas.length],
  );

  const dadosEvolucao = useMemo(() => {
    const meses = Array.from({ length: 12 }, (_, indice) => {
      const data = new Date(
        agora.getFullYear(),
        agora.getMonth() - 11 + indice,
        1,
      );
      return {
        data,
        chave: obterChaveMes(data),
        total: 0,
        aprovadas: 0,
        rejeitadas: 0,
      };
    });
    const mesesPorChave = new Map(meses.map((mes) => [mes.chave, mes]));

    aprovacoes.forEach((registro) => {
      const data = obterData(registro);
      const mes = data && mesesPorChave.get(obterChaveMes(data));
      if (!mes) {
        return;
      }

      if (registro.status === "Aprovado") {
        mes.aprovadas += 1;
        mes.total += 1;
      } else if (registro.status === "Rejeitado") {
        mes.rejeitadas += 1;
        mes.total += 1;
      }
    });

    return {
      labels: meses.map((mes) =>
        mes.data.toLocaleDateString("pt-BR", { month: "short" }),
      ),
      datasets: [
        {
          label: "Aprovação",
          data: meses.map((mes) =>
            mes.total ? Math.round((mes.aprovadas / mes.total) * 100) : null,
          ),
          borderColor: CORES.azul,
          backgroundColor: "rgba(27, 88, 221, 0.1)",
          pointBackgroundColor: "#ffffff",
          pointBorderColor: CORES.azul,
          pointBorderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          fill: true,
          tension: 0.35,
          spanGaps: false,
        },
        {
          label: "Reprovação",
          data: meses.map((mes) =>
            mes.total ? Math.round((mes.rejeitadas / mes.total) * 100) : null,
          ),
          borderColor: CORES.rejeitada,
          backgroundColor: "rgba(185, 28, 28, 0.06)",
          pointBackgroundColor: "#ffffff",
          pointBorderColor: CORES.rejeitada,
          pointBorderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          fill: false,
          tension: 0.35,
          spanGaps: false,
        },
      ],
    };
  }, [aprovacoes, agora]);

  const dadosSemanais = useMemo(() => {
    const dias = Array.from({ length: 7 }, (_, indice) => {
      const data = new Date(agora);
      data.setDate(data.getDate() - 6 + indice);
      data.setHours(0, 0, 0, 0);
      return { data, chave: obterChaveDia(data), aprovadas: 0, rejeitadas: 0 };
    });
    const diasPorChave = new Map(dias.map((dia) => [dia.chave, dia]));

    aprovacoes.forEach((registro) => {
      const data = obterData(registro);
      const dia = data && diasPorChave.get(obterChaveDia(data));
      if (!dia) {
        return;
      }

      if (registro.status === "Aprovado") {
        dia.aprovadas += 1;
      } else if (registro.status === "Rejeitado") {
        dia.rejeitadas += 1;
      }
    });

    return {
      labels: dias.map((dia) =>
        dia.data.toLocaleDateString("pt-BR", {
          weekday: "short",
          day: "2-digit",
        }),
      ),
      datasets: [
        {
          label: "Aprovadas",
          data: dias.map((dia) => dia.aprovadas),
          backgroundColor: CORES.azul,
          borderRadius: 5,
          borderSkipped: false,
          stack: "inspecoes",
        },
        {
          label: "Reprovadas",
          data: dias.map((dia) => dia.rejeitadas),
          backgroundColor: "#cbd5e1",
          borderRadius: 5,
          borderSkipped: false,
          stack: "inspecoes",
        },
      ],
    };
  }, [aprovacoes, agora]);

  const opcoesRosca = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: "76%",
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: CORES.tooltip,
          padding: 12,
          callbacks: {
            label: (context) => ` ${context.label}: ${context.parsed} peças`,
          },
        },
      },
    }),
    [],
  );

  const opcoesEvolucao = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: "index" },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: CORES.tooltip,
          padding: 12,
          callbacks: {
            label: (context) =>
              ` ${context.dataset.label}: ${context.parsed.y}%`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: CORES.texto,
            maxRotation: 0,
            font: { family: "Inter, Segoe UI, sans-serif", size: 10 },
          },
        },
        y: {
          min: 0,
          max: 100,
          ticks: {
            stepSize: 25,
            color: CORES.texto,
            callback: (valor) => `${valor}%`,
          },
          grid: { color: CORES.grade },
        },
      },
    }),
    [],
  );

  const opcoesSemanais = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: CORES.tooltip,
          padding: 12,
          callbacks: {
            label: (context) =>
              ` ${context.dataset.label}: ${context.parsed.y}`,
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          ticks: {
            color: CORES.texto,
            maxRotation: 0,
            font: { family: "Inter, Segoe UI, sans-serif", size: 10 },
          },
        },
        y: {
          stacked: true,
          beginAtZero: true,
          ticks: { precision: 0, color: CORES.texto },
          grid: { color: CORES.grade },
        },
      },
    }),
    [],
  );

  const dadosDisponiveis = !carregando && !erro;
  const rotuloPeriodo =
    periodo === "all" ? "Todo o período" : `Últimos ${periodo} dias`;
  const opcoesPeriodo = [
    { valor: "30", rotulo: "Últimos 30 dias" },
    { valor: "90", rotulo: "Últimos 90 dias" },
    { valor: "all", rotulo: "Todo o período" },
  ];

  const selecionarPeriodo = (valor) => {
    setPeriodo(valor);
    periodoDropdownRef.current.open = false;
    periodoSummaryRef.current?.focus();
  };

  const lidarComTecladoPeriodo = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      periodoDropdownRef.current.open = false;
      periodoSummaryRef.current?.focus();
      return;
    }

    if (
      event.target === periodoSummaryRef.current &&
      ["ArrowDown", "ArrowUp"].includes(event.key)
    ) {
      event.preventDefault();
      periodoDropdownRef.current.open = true;
      const indiceSelecionado = opcoesPeriodo.findIndex(
        (opcao) => opcao.valor === periodo,
      );
      periodoOpcaoRefs.current[indiceSelecionado]?.focus();
      return;
    }

    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      return;
    }

    const indiceAtual = periodoOpcaoRefs.current.indexOf(event.target);
    if (indiceAtual < 0) {
      return;
    }

    event.preventDefault();
    const indiceSeguinte =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? opcoesPeriodo.length - 1
          : (indiceAtual +
              (event.key === "ArrowDown" ? 1 : opcoesPeriodo.length - 1)) %
            opcoesPeriodo.length;
    periodoOpcaoRefs.current[indiceSeguinte]?.focus();
  };

  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <div className="dashboard__heading">
          <button
            type="button"
            className="dashboard__back"
            onClick={onVoltar}
            aria-label="Voltar para o início"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            <span>Voltar</span>
          </button>
          <div>
            <h2 className="dashboard__title">Dashboard da Qualidade</h2>
            <p className="dashboard__subtitle">
              Visão geral das inspeções e indicadores de qualidade
            </p>
          </div>
        </div>
        <details
          className="dashboard__period-control"
          ref={periodoDropdownRef}
          onKeyDown={lidarComTecladoPeriodo}
        >
          <summary
            className="dashboard__period-summary"
            ref={periodoSummaryRef}
            aria-label={`Período selecionado: ${rotuloPeriodo}`}
          >
            <CalendarDays size={18} aria-hidden="true" />
            <span>
              <small>Período</small>
              <strong>{rotuloPeriodo}</strong>
            </span>
            <ChevronDown
              className="dashboard__period-chevron"
              size={16}
              aria-hidden="true"
            />
          </summary>
          <div
            className="dashboard__period-menu"
            role="group"
            aria-label="Filtrar indicadores por período"
          >
            {opcoesPeriodo.map((opcao, indice) => (
              <button
                key={opcao.valor}
                ref={(element) => {
                  periodoOpcaoRefs.current[indice] = element;
                }}
                type="button"
                className={`dashboard__period-option ${
                  periodo === opcao.valor
                    ? "dashboard__period-option--selected"
                    : ""
                }`}
                aria-pressed={periodo === opcao.valor}
                onClick={() => selecionarPeriodo(opcao.valor)}
              >
                <span>{opcao.rotulo}</span>
                {periodo === opcao.valor && (
                  <CheckCircle2 size={16} aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        </details>
      </header>

      {erro && (
        <p className="dashboard__error" role="alert">
          {erro}
        </p>
      )}

      <section className="dashboard__metrics" aria-label="Indicadores gerais">
        <article className="dashboard__metric-card dashboard__metric-card--total">
          <span className="dashboard__metric-icon">
            <ClipboardCheck size={23} aria-hidden="true" />
          </span>
          <div>
            <span className="dashboard__metric-valor">
              {dadosDisponiveis ? estatisticas.total : "—"}
            </span>
            <span className="dashboard__metric-label">Total de inspeções</span>
          </div>
        </article>
        <article className="dashboard__metric-card dashboard__metric-card--approved">
          <span className="dashboard__metric-icon dashboard__metric-icon--approved">
            <CheckCircle2 size={23} aria-hidden="true" />
          </span>
          <div className="dashboard__metric-content">
            <span className="dashboard__metric-valor">
              {dadosDisponiveis ? estatisticas.aprovadas.length : "—"}
            </span>
            <span className="dashboard__metric-label">Peças aprovadas</span>
            <span className="dashboard__metric-progress">
              <span
                className="dashboard__metric-progress-fill dashboard__metric-progress-fill--approved"
                style={{
                  width: `${dadosDisponiveis ? estatisticas.percentualAprovado : 0}%`,
                }}
              />
            </span>
          </div>
        </article>
        <article className="dashboard__metric-card dashboard__metric-card--rejected">
          <span className="dashboard__metric-icon dashboard__metric-icon--rejected">
            <XCircle size={23} aria-hidden="true" />
          </span>
          <div className="dashboard__metric-content">
            <span className="dashboard__metric-valor">
              {dadosDisponiveis ? estatisticas.rejeitadas.length : "—"}
            </span>
            <span className="dashboard__metric-label">Peças reprovadas</span>
            <span className="dashboard__metric-progress">
              <span
                className="dashboard__metric-progress-fill dashboard__metric-progress-fill--rejected"
                style={{
                  width: `${dadosDisponiveis ? estatisticas.percentualRejeitado : 0}%`,
                }}
              />
            </span>
          </div>
        </article>
        <article className="dashboard__metric-card dashboard__metric-card--rate">
          <span className="dashboard__rate-icon">
            <TrendingUp size={25} aria-hidden="true" />
          </span>
          <div>
            <span className="dashboard__metric-label">Índice de aprovação</span>
            <span className="dashboard__rate-value">
              {dadosDisponiveis ? `${estatisticas.percentualAprovado}%` : "—"}
            </span>
          </div>
        </article>
      </section>

      <section className="dashboard__grid" aria-label="Análise de qualidade">
        <article className="dashboard__panel dashboard__panel--distribution">
          <div className="dashboard__panel-header">
            <div className="dashboard__panel-title-wrap">
              <span className="dashboard__panel-icon">
                <PieChart size={18} aria-hidden="true" />
              </span>
              <h3 className="dashboard__panel-title">
                Resultado das inspeções
              </h3>
            </div>
            <span className="dashboard__panel-period">{rotuloPeriodo}</span>
          </div>
          <div className="dashboard__distribution">
            {carregando ? (
              <p className="dashboard__chart-message">Carregando gráfico...</p>
            ) : estatisticas.aprovadas.length +
                estatisticas.rejeitadas.length ===
              0 ? (
              <p className="dashboard__chart-message">
                Não há resultados para este período.
              </p>
            ) : (
              <>
                <div className="dashboard__donut">
                  <Grafico
                    tipo="doughnut"
                    dados={dadosResultado}
                    opcoes={opcoesRosca}
                    rotulo={`Resultado: ${estatisticas.percentualAprovado}% aprovadas`}
                  />
                  <div className="dashboard__donut-center" aria-hidden="true">
                    <strong>{estatisticas.percentualAprovado}%</strong>
                    <span>Aprovação</span>
                  </div>
                </div>
                <div className="dashboard__result-legend">
                  <div className="dashboard__result-item">
                    <span className="dashboard__legend-dot dashboard__legend-dot--approved" />
                    <span>Aprovadas</span>
                    <strong>{estatisticas.aprovadas.length}</strong>
                    <small>{estatisticas.percentualAprovado}%</small>
                  </div>
                  <div className="dashboard__result-item">
                    <span className="dashboard__legend-dot dashboard__legend-dot--rejected" />
                    <span>Reprovadas</span>
                    <strong>{estatisticas.rejeitadas.length}</strong>
                    <small>{estatisticas.percentualRejeitado}%</small>
                  </div>
                </div>
              </>
            )}
          </div>
        </article>

        <article className="dashboard__panel dashboard__panel--trend">
          <div className="dashboard__panel-header">
            <div className="dashboard__panel-title-wrap">
              <span className="dashboard__panel-icon">
                <TrendingUp size={18} aria-hidden="true" />
              </span>
              <h3 className="dashboard__panel-title">Evolução da qualidade</h3>
            </div>
            <div className="dashboard__chart-legend">
              <span>
                <i className="dashboard__legend-dot dashboard__legend-dot--approved" />
                Aprovação
              </span>
              <span>
                <i className="dashboard__legend-dot dashboard__legend-dot--rejected" />
                Reprovação
              </span>
            </div>
          </div>
          <div className="dashboard__trend-chart">
            {carregando ? (
              <p className="dashboard__chart-message">
                Carregando histórico...
              </p>
            ) : (
              <Grafico
                tipo="line"
                dados={dadosEvolucao}
                opcoes={opcoesEvolucao}
                rotulo="Evolução mensal dos índices de aprovação e reprovação"
              />
            )}
          </div>
          <p className="dashboard__chart-footnote">
            Percentual mensal sobre as inspeções concluídas
          </p>
        </article>

        <article className="dashboard__panel dashboard__panel--weekly">
          <div className="dashboard__panel-header">
            <div className="dashboard__panel-title-wrap">
              <span className="dashboard__panel-icon">
                <CalendarDays size={18} aria-hidden="true" />
              </span>
              <h3 className="dashboard__panel-title">Inspeções por dia</h3>
            </div>
            <span className="dashboard__panel-period">Últimos 7 dias</span>
          </div>
          <div className="dashboard__weekly-chart">
            {carregando ? (
              <p className="dashboard__chart-message">
                Carregando histórico...
              </p>
            ) : (
              <Grafico
                tipo="bar"
                dados={dadosSemanais}
                opcoes={opcoesSemanais}
                rotulo="Inspeções aprovadas e reprovadas nos últimos sete dias"
              />
            )}
          </div>
          <div className="dashboard__chart-legend dashboard__chart-legend--below">
            <span>
              <i className="dashboard__legend-dot dashboard__legend-dot--approved" />
              Aprovadas
            </span>
            <span>
              <i className="dashboard__legend-dot dashboard__legend-dot--rejected" />
              Reprovadas
            </span>
          </div>
        </article>

        <article className="dashboard__panel dashboard__panel--auditors">
          <div className="dashboard__panel-header">
            <div className="dashboard__panel-title-wrap">
              <span className="dashboard__panel-icon">
                <Trophy size={18} aria-hidden="true" />
              </span>
              <h3 className="dashboard__panel-title">Auditores em destaque</h3>
            </div>
            <span className="dashboard__panel-period">{rotuloPeriodo}</span>
          </div>
          <div className="dashboard__auditors">
            {carregando ? (
              <p className="dashboard__chart-message">
                Carregando auditores...
              </p>
            ) : estatisticas.auditores.length === 0 ? (
              <p className="dashboard__chart-message">
                Não há registros de auditores neste período.
              </p>
            ) : (
              estatisticas.auditores.map((auditor, indice) => {
                const maiorTotal = estatisticas.auditores[0].total;
                const participacao = Math.round(
                  (auditor.total / estatisticas.total) * 100,
                );

                return (
                  <div className="dashboard__auditor-row" key={auditor.nome}>
                    <span
                      className="dashboard__avatar"
                      aria-hidden="true"
                      data-rank={indice + 1}
                    >
                      {obterIniciais(auditor.nome) || (
                        <UserRound size={17} aria-hidden="true" />
                      )}
                    </span>
                    <div className="dashboard__auditor-main">
                      <div className="dashboard__auditor-topline">
                        <strong title={auditor.nome}>{auditor.nome}</strong>
                        <span>{auditor.total} inspeções</span>
                      </div>
                      <div
                        className="dashboard__auditor-progress"
                        role="progressbar"
                        aria-label={`${auditor.nome}: ${participacao}% das inspeções no período`}
                        aria-valuenow={participacao}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <span
                          style={{
                            width: `${(auditor.total / maiorTotal) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                    <span className="dashboard__auditor-share">
                      {participacao}%
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </article>

        <article className="dashboard__panel dashboard__panel--recent">
          <div className="dashboard__panel-header">
            <div className="dashboard__panel-title-wrap">
              <span className="dashboard__panel-icon">
                <Clock3 size={18} aria-hidden="true" />
              </span>
              <h3 className="dashboard__panel-title">Inspeções recentes</h3>
            </div>
            <span className="dashboard__panel-period">{rotuloPeriodo}</span>
          </div>
          <div className="dashboard__recent-table-wrap">
            <table className="dashboard__recent-table">
              <thead>
                <tr>
                  <th scope="col">Data</th>
                  <th scope="col">Resultado</th>
                  <th scope="col">Responsável</th>
                </tr>
              </thead>
              <tbody>
                {carregando ? (
                  <tr>
                    <td colSpan="3" className="dashboard__table-message">
                      Carregando inspeções...
                    </td>
                  </tr>
                ) : estatisticas.recentes.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="dashboard__table-message">
                      Nenhuma inspeção neste período.
                    </td>
                  </tr>
                ) : (
                  estatisticas.recentes.map((registro) => {
                    const aprovada = registro.status === "Aprovado";
                    return (
                      <tr key={registro.id}>
                        <td>{formatarDataCurta(registro.createdAt)}</td>
                        <td>
                          <span
                            className={`dashboard__status ${aprovada ? "dashboard__status--approved" : "dashboard__status--rejected"}`}
                          >
                            {aprovada ? (
                              <CheckCircle2 size={13} aria-hidden="true" />
                            ) : (
                              <XCircle size={13} aria-hidden="true" />
                            )}
                            {aprovada ? "Aprovada" : "Reprovada"}
                          </span>
                        </td>
                        <td title={registro.auditor}>
                          {registro.auditor || "—"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <p className="dashboard__recent-caption">
            {dadosDisponiveis
              ? `Exibindo ${estatisticas.recentes.length} de ${estatisticas.total} inspeções`
              : "Atualizado com os registros disponíveis"}
          </p>
        </article>
      </section>
    </div>
  );
}

export default Dashboard;
