import { useState } from "react";
import {
  Settings as SettingsIcon,
  LayoutDashboard,
  ClipboardList,
} from "lucide-react";
import "./App.css";
import CortarComprimento from "./components/CortarComprimento";
import CortarHaste from "./components/CortarHaste";
import CortarTarugo from "./components/CortarTarugo";
import Dashboard from "./components/Dashboard";
import EndireitamentoPrutton from "./components/EndireitamentoPrutton";
import EndireitamentoRD6 from "./components/EndireitamentoRD6";
import Forjar from "./components/Forjar";
import Registro from "./components/Registro";
import Settings from "./components/Settings";
import SoldaPorFriccao from "./components/SoldaPorFriccao";
import Usuarios from "./components/Usuarios";
import {
  IconArrowRight,
  IconCortarHaste,
  IconCortarTarugo,
  IconCorteComprimento,
  IconEndireitamentoPrutton,
  IconEndireitamentoRD6,
  IconPrensa,
  IconQualityShield,
  IconSoldaFriccao,
} from "./components/IndustrialIcons";

const PROCESSOS_INDUSTRIAIS = [
  {
    id: "cortar-tarugo-federal",
    nome: "Cortar Tarugo - Federal",
    codigo: "FIP 001",
    categoria: "Operação Corte de Tarugo",
    rota: "/cortar-tarugo-federal",
    Icone: IconCortarTarugo,
  },
  {
    id: "cortar-haste-14h",
    nome: "Cortar haste - 14H",
    codigo: "FIP 008",
    categoria: "Operação Cortar Haste",
    rota: "/cortar-haste-14h",
    Icone: IconCortarHaste,
  },
  {
    id: "prensa",
    nome: "Prensa",
    codigo: "FIP 004",
    categoria: "Operação Forjar a Quente",
    rota: "/prensa",
    Icone: IconPrensa,
  },
  {
    id: "corte-comprimento-2rc",
    nome: "Corte de comprimento 2RC",
    codigo: "FIP 104",
    categoria: "Operação Corte de Comprimento",
    rota: "/corte-comprimento-2rc",
    Icone: IconCorteComprimento,
  },
  {
    id: "solda-friccao-35f",
    nome: "Solda por fricção 35F",
    codigo: "FIP 043",
    categoria: "Operação Soldar por Fricção",
    rota: "/solda-friccao-35f",
    Icone: IconSoldaFriccao,
  },
  {
    id: "endireitamento-prutton",
    nome: "Endireitamento Prutton",
    codigo: "FIP 006",
    categoria: "Operação Endireitar Válvula",
    rota: "/endireitamento-prutton",
    Icone: IconEndireitamentoPrutton,
  },
  {
    id: "endireitamento-rd6",
    nome: "Endireitamento RD6",
    codigo: "FIP 007",
    categoria: "Operação Endireitar Válvula",
    rota: "/endireitamento-rd6",
    Icone: IconEndireitamentoRD6,
  },
];

function App() {
  const [processoSelecionado, setProcessoSelecionado] = useState(null);
  const [mostrarCortarHaste, setMostrarCortarHaste] = useState(false);
  const [mostrarCortarTarugo, setMostrarCortarTarugo] = useState(false);
  const [mostrarForjar, setMostrarForjar] = useState(false);
  const [mostrarCortarComprimento, setMostrarCortarComprimento] =
    useState(false);
  const [mostrarSoldaPorFriccao, setMostrarSoldaPorFriccao] = useState(false);
  const [mostrarEndireitamentoPrutton, setMostrarEndireitamentoPrutton] =
    useState(false);
  const [mostrarEndireitamentoRD6, setMostrarEndireitamentoRD6] =
    useState(false);
  const [mostrarSettings, setMostrarSettings] = useState(false);
  const [mostrarUsuarios, setMostrarUsuarios] = useState(false);
  const [mostrarDashboard, setMostrarDashboard] = useState(false);
  const [mostrarRegistro, setMostrarRegistro] = useState(false);

  // Fecha todas as views e abre apenas a selecionada
  const navegarPara = (view) => {
    setMostrarCortarHaste(view === "cortarHaste");
    setMostrarCortarTarugo(view === "cortarTarugo");
    setMostrarForjar(view === "forjar");
    setMostrarCortarComprimento(view === "cortarComprimento");
    setMostrarSoldaPorFriccao(view === "soldaPorFriccao");
    setMostrarEndireitamentoPrutton(view === "endireitamentoPrutton");
    setMostrarEndireitamentoRD6(view === "endireitamentoRD6");
    setMostrarSettings(view === "settings");
    setMostrarUsuarios(view === "usuarios");
    setMostrarDashboard(view === "dashboard");
    setMostrarRegistro(view === "registro");
    setProcessoSelecionado(null);
  };

  const handleAcessarProcesso = (processo) => {
    if (processo.id === "cortar-haste-14h") {
      navegarPara("cortarHaste");
      return;
    }
    if (processo.id === "cortar-tarugo-federal") {
      navegarPara("cortarTarugo");
      return;
    }
    if (processo.id === "prensa") {
      navegarPara("forjar");
      return;
    }
    if (processo.id === "corte-comprimento-2rc") {
      navegarPara("cortarComprimento");
      return;
    }
    if (processo.id === "solda-friccao-35f") {
      navegarPara("soldaPorFriccao");
      return;
    }
    if (processo.id === "endireitamento-prutton") {
      navegarPara("endireitamentoPrutton");
      return;
    }
    if (processo.id === "endireitamento-rd6") {
      navegarPara("endireitamentoRD6");
      return;
    }
    setMostrarCortarHaste(false);
    setMostrarDashboard(false);
    setMostrarRegistro(false);
    setProcessoSelecionado(processo);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__container">
          <div className="app-header__brand">
            <div className="app-header__emblem">
              <IconQualityShield className="app-header__emblem-icon" />
            </div>
            <div className="app-header__titles">
              <span className="app-header__eyebrow">
                Forjaria SJDC • Controle de Qualidade
              </span>
              <h1 className="app-header__title">
                Sistema de Aprovação da Qualidade
              </h1>
            </div>
          </div>
          {/* Grupo de ações no cabeçalho */}
          <div className="app-header__actions">
            {/* Dashboard */}
            <button
              type="button"
              className={`app-header__action-btn ${mostrarDashboard ? "app-header__action-btn--active" : ""}`}
              aria-label="Dashboard"
              title="Dashboard"
              onClick={() => navegarPara("dashboard")}
            >
              <LayoutDashboard className="app-header__action-icon" />
            </button>

            {/* Registros */}
            <button
              type="button"
              className={`app-header__action-btn ${mostrarRegistro ? "app-header__action-btn--active" : ""}`}
              aria-label="Registros de aprovação"
              title="Registros"
              onClick={() => navegarPara("registro")}
            >
              <ClipboardList className="app-header__action-icon" />
            </button>

            {/* Configurações */}
            <button
              type="button"
              className={`app-header__action-btn ${mostrarSettings || mostrarUsuarios ? "app-header__action-btn--active" : ""}`}
              aria-label="Abrir configurações"
              title="Configurações"
              onClick={() => navegarPara("settings")}
            >
              <SettingsIcon className="app-header__action-icon" />
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {mostrarUsuarios ? (
          <Usuarios onSair={() => navegarPara(null)} />
        ) : mostrarSettings ? (
          <Settings
            onLoginSuccess={() => {
              setMostrarSettings(false);
              setMostrarUsuarios(true);
            }}
            onVoltar={() => navegarPara(null)}
          />
        ) : mostrarDashboard ? (
          <Dashboard onVoltar={() => navegarPara(null)} />
        ) : mostrarRegistro ? (
          <Registro onVoltar={() => navegarPara(null)} />
        ) : mostrarCortarHaste ? (
          <CortarHaste onVoltar={() => navegarPara(null)} />
        ) : mostrarCortarTarugo ? (
          <CortarTarugo onVoltar={() => navegarPara(null)} />
        ) : mostrarForjar ? (
          <Forjar onVoltar={() => navegarPara(null)} />
        ) : mostrarCortarComprimento ? (
          <CortarComprimento onVoltar={() => navegarPara(null)} />
        ) : mostrarSoldaPorFriccao ? (
          <SoldaPorFriccao onVoltar={() => navegarPara(null)} />
        ) : mostrarEndireitamentoPrutton ? (
          <EndireitamentoPrutton onVoltar={() => navegarPara(null)} />
        ) : mostrarEndireitamentoRD6 ? (
          <EndireitamentoRD6 onVoltar={() => navegarPara(null)} />
        ) : (
          <section
            className="processes-section"
            aria-labelledby="processes-heading"
          >
            <div className="processes-section__header">
              <div>
                <h2 id="processes-heading" className="processes-section__title">
                  Setores e Processos Produtivos
                </h2>
                <p className="processes-section__subtitle">
                  Selecione a operação industrial para iniciar a inspeção e
                  aprovação das peças.
                </p>
              </div>
              <span className="processes-section__count">
                {PROCESSOS_INDUSTRIAIS.length} operações disponíveis
              </span>
            </div>

            {processoSelecionado && (
              <div
                className="selection-banner"
                role="status"
                aria-live="polite"
              >
                <div>
                  <strong>{processoSelecionado.nome}</strong>
                  <span>
                    {" "}
                    — Página do setor ({processoSelecionado.rota}) será
                    vinculada nas próximas etapas.
                  </span>
                </div>
                <button
                  type="button"
                  className="selection-banner__close"
                  onClick={() => setProcessoSelecionado(null)}
                  aria-label="Fechar aviso"
                >
                  ×
                </button>
              </div>
            )}

            <div className="processes-grid">
              {PROCESSOS_INDUSTRIAIS.map((processo) => {
                const IconeProcesso = processo.Icone;
                const isSelected = processoSelecionado?.id === processo.id;

                return (
                  <button
                    key={processo.id}
                    type="button"
                    data-route={processo.rota}
                    className={`process-button ${isSelected ? "process-button--selected" : ""}`}
                    onClick={() => handleAcessarProcesso(processo)}
                  >
                    <div className="process-button__top">
                      <span className="process-button__icon-box">
                        <IconeProcesso className="process-button__icon" />
                      </span>
                      <span className="process-button__code">
                        {processo.codigo}
                      </span>
                    </div>

                    <div className="process-button__body">
                      <span className="process-button__category">
                        {processo.categoria}
                      </span>
                      <span className="process-button__name">
                        {processo.nome}
                      </span>
                    </div>

                    <div className="process-button__footer">
                      <span className="process-button__action">
                        Acessar inspeção
                      </span>
                      <IconArrowRight className="process-button__arrow" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
