/**
 * Ícones SVG industriais — processos de forjamento de aço e corte
 * Redesenhados com maior detalhe técnico e legibilidade visual.
 */

const svg48 = {
  viewBox: '0 0 48 48',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  'aria-hidden': 'true',
};

/* ─────────────────────────────────────────────────────────────
   Escudo de Qualidade — cabeçalho
   ───────────────────────────────────────────────────────────── */
export function IconQualityShield({ className = '' }) {
  return (
    <svg {...svg48} className={className}>
      {/* Corpo do escudo */}
      <path
        d="M24 3L7 10V23C7 33.6 14.6 43.4 24 46C33.4 43.4 41 33.6 41 23V10L24 3Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.08"
      />
      {/* Faixa laranja de acento */}
      <path
        d="M24 3L7 10V13L24 6L41 13V10L24 3Z"
        fill="var(--accent-primary)"
        fillOpacity="0.6"
      />
      {/* Check de aprovação */}
      <path
        d="M16 24.5L21.5 30L32 18"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Cortar Haste — 14H
   Haste redonda seccionada por guilhotina industrial de precisão
   ───────────────────────────────────────────────────────────── */
export function IconCortarHaste({ className = '' }) {
  return (
    <svg {...svg48} className={className}>
      {/* Haste esquerda com chanfro */}
      <path
        d="M4 20H20V28H4V20Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.07"
      />
      {/* Furo central na haste esquerda */}
      <circle cx="12" cy="24" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      {/* Haste direita */}
      <path
        d="M28 20H44V28H28V20Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.07"
      />
      <circle cx="36" cy="24" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      {/* Lâmina / guilhotina descendente */}
      <path
        d="M20 5H28L26.5 19H21.5L20 5Z"
        fill="var(--accent-primary)"
        fillOpacity="0.2"
        stroke="var(--accent-primary)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Fio da lâmina — linha de corte */}
      <line x1="24" y1="19" x2="24" y2="29" stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Faíscas de corte */}
      <path d="M21 32L18 36M27 32L30 36M24 33L24 37" stroke="var(--accent-primary)" strokeWidth="1.8" strokeLinecap="round" />
      {/* Mesa de apoio */}
      <rect x="6" y="34" width="36" height="3" rx="1.5" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Cortar Tarugo — Federal
   Disco de corte abrasivo seccionando tarugo maciço de aço
   ───────────────────────────────────────────────────────────── */
export function IconCortarTarugo({ className = '' }) {
  return (
    <svg {...svg48} className={className}>
      {/* Tarugo esquerdo — vista isométrica */}
      <path
        d="M5 18L11 13H22V35H5V18Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.07"
      />
      <path d="M11 13L11 35" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
      {/* Tarugo direito */}
      <path
        d="M26 13H38L43 18V35H26V13Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.07"
      />
      {/* Disco de corte abrasivo */}
      <circle cx="24" cy="10" r="8" stroke="var(--accent-primary)" strokeWidth="2.2" fill="var(--accent-primary)" fillOpacity="0.08" />
      <circle cx="24" cy="10" r="2" fill="var(--accent-primary)" />
      {/* Ranhuras do disco */}
      <line x1="24" y1="2" x2="24" y2="6" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="24" y1="14" x2="24" y2="18" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="16" y1="10" x2="20" y2="10" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="28" y1="10" x2="32" y2="10" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round" />
      {/* Linha de corte descendente */}
      <line x1="24" y1="18" x2="24" y2="38" stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Faíscas na zona de contato */}
      <path d="M20 24L17 28M28 24L31 28M22 26L19 32M26 26L29 32" stroke="var(--accent-primary)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Prensa
   Pistão hidráulico descendo sobre peça aquecida em matriz
   ───────────────────────────────────────────────────────────── */
export function IconPrensa({ className = '' }) {
  return (
    <svg {...svg48} className={className}>
      {/* Viga superior / cabeçote */}
      <rect x="6" y="4" width="36" height="5" rx="2" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2" />
      {/* Cilindro hidráulico */}
      <rect x="20" y="9" width="8" height="10" rx="1" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.07" />
      {/* Pistão */}
      <rect x="17" y="19" width="14" height="4" rx="1" fill="var(--accent-primary)" fillOpacity="0.25" stroke="var(--accent-primary)" strokeWidth="2" />
      {/* Haste do pistão */}
      <line x1="24" y1="23" x2="24" y2="29" stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Peça aquecida (laranja = quente) */}
      <rect x="13" y="29" width="22" height="5" rx="1.5" fill="var(--accent-primary)" fillOpacity="0.3" stroke="var(--accent-primary)" strokeWidth="2" />
      {/* Ondas de calor */}
      <path d="M18 27C18 25.5 20 25.5 20 27M22 26C22 24 24 24 24 26M26 27C26 25.5 28 25.5 28 27" stroke="var(--accent-primary)" strokeWidth="1.5" strokeLinecap="round" />
      {/* Matriz / bigorna */}
      <path
        d="M9 34H39V40H33V44H15V40H9V34Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.1"
      />
      {/* Setas de força */}
      <path d="M9 16L6 19M39 16L42 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Corte de Comprimento — 2RC
   Barra com régua calibrada e corte dimensional preciso
   ───────────────────────────────────────────────────────────── */
export function IconCorteComprimento({ className = '' }) {
  return (
    <svg {...svg48} className={className}>
      {/* Régua de medição superior */}
      <rect x="5" y="6" width="38" height="6" rx="1" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.06" />
      {/* Marcações da régua */}
      <line x1="9" y1="6" x2="9" y2="12" stroke="currentColor" strokeWidth="1.5" />
      <line x1="17" y1="8" x2="17" y2="12" stroke="currentColor" strokeWidth="1.2" />
      <line x1="25" y1="6" x2="25" y2="12" stroke="currentColor" strokeWidth="1.5" />
      <line x1="33" y1="8" x2="33" y2="12" stroke="currentColor" strokeWidth="1.2" />
      <line x1="41" y1="6" x2="41" y2="12" stroke="currentColor" strokeWidth="1.5" />
      {/* Barra principal sendo cortada */}
      <rect x="5" y="19" width="22" height="11" rx="1.5" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.07" />
      {/* Detalhe de seção transversal */}
      <rect x="5" y="22" width="22" height="5" rx="1" fill="currentColor" fillOpacity="0.1" />
      {/* Fragmento cortado */}
      <rect x="30" y="19" width="13" height="11" rx="1.5" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2" fill="currentColor" fillOpacity="0.04" />
      {/* Lâmina de corte de precisão */}
      <line x1="27.5" y1="13" x2="27.5" y2="38" stroke="var(--accent-primary)" strokeWidth="3" strokeLinecap="round" />
      {/* Triangulo indicador de corte */}
      <path d="M24 36L27.5 42L31 36Z" fill="var(--accent-primary)" />
      {/* Cota de dimensão */}
      <path d="M5 36H22M5 33V39M22 33V39" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Solda por Fricção — 35F
   Dois eixos pressionados em rotação gerando fusão por calor
   ───────────────────────────────────────────────────────────── */
export function IconSoldaFriccao({ className = '' }) {
  return (
    <svg {...svg48} className={className}>
      {/* Eixo esquerdo */}
      <rect x="3" y="18" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.07" />
      {/* Detalhe de ranhuramento no eixo esquerdo */}
      <line x1="8" y1="18" x2="8" y2="30" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 2" />
      <line x1="13" y1="18" x2="13" y2="30" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 2" />
      {/* Eixo direito */}
      <rect x="27" y="18" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.07" />
      <line x1="35" y1="18" x2="35" y2="30" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 2" />
      <line x1="40" y1="18" x2="40" y2="30" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 2" />
      {/* Zona de fusão / cordão de solda */}
      <rect x="21" y="15" width="6" height="18" rx="2" fill="var(--accent-primary)" fillOpacity="0.25" stroke="var(--accent-primary)" strokeWidth="2" />
      {/* Rebarbas de solda por fricção */}
      <path d="M21 20C19 18 17 20 19 22M27 20C29 18 31 20 29 22M21 28C19 26 17 28 19 30M27 28C29 26 31 28 29 30" stroke="var(--accent-primary)" strokeWidth="1.6" strokeLinecap="round" />
      {/* Seta de rotação esquerda */}
      <path d="M7 13C7 9 15 9 15 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M15 13L13 11M15 13L17 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Faíscas de calor */}
      <path d="M24 10V14M20 11.5L23 13.5M28 11.5L25 13.5" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 34V38M20 36.5L23 34.5M28 36.5L25 34.5" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Endireitamento Prutton
   Barra deformada sendo pressionada entre 3 rolos de calibração
   ───────────────────────────────────────────────────────────── */
export function IconEndireitamentoPrutton({ className = '' }) {
  return (
    <svg {...svg48} className={className}>
      {/* Rolo superior esquerdo */}
      <circle cx="14" cy="12" r="6" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
      <circle cx="14" cy="12" r="2" fill="currentColor" fillOpacity="0.3" />
      {/* Rolo superior direito */}
      <circle cx="34" cy="12" r="6" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
      <circle cx="34" cy="12" r="2" fill="currentColor" fillOpacity="0.3" />
      {/* Barra deformada entrando (curva) */}
      <path d="M4 22C4 22 8 20 12 24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="2.5 2" />
      {/* Barra centralizada sendo endireitada */}
      <rect x="4" y="21" width="40" height="6" rx="2" stroke="var(--accent-primary)" strokeWidth="2.2" fill="var(--accent-primary)" fillOpacity="0.1" />
      {/* Rolo inferior central — pressão de endireitamento */}
      <circle cx="24" cy="36" r="6" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
      <circle cx="24" cy="36" r="2" fill="currentColor" fillOpacity="0.3" />
      {/* Setas de pressão vertical */}
      <path d="M24 42V46M22 44L24 46L26 44" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Barra saindo reta */}
      <path d="M36 24L44 24" stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M41 21L44 24L41 27" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Endireitamento RD6
   Bateria de 6 rolos dispostos em dois conjuntos alternados
   ───────────────────────────────────────────────────────────── */
export function IconEndireitamentoRD6({ className = '' }) {
  return (
    <svg {...svg48} className={className}>
      {/* Trilhos guia laterais */}
      <rect x="3" y="3" width="3" height="42" rx="1.5" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.5" />
      <rect x="42" y="3" width="3" height="42" rx="1.5" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.5" />
      {/* 3 rolos superiores */}
      <circle cx="13" cy="13" r="4.5" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
      <circle cx="13" cy="13" r="1.8" fill="currentColor" fillOpacity="0.25" />
      <circle cx="24" cy="13" r="4.5" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
      <circle cx="24" cy="13" r="1.8" fill="currentColor" fillOpacity="0.25" />
      <circle cx="35" cy="13" r="4.5" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
      <circle cx="35" cy="13" r="1.8" fill="currentColor" fillOpacity="0.25" />
      {/* Barra sendo processada — eixo retilíneo */}
      <rect x="6" y="21" width="36" height="6" rx="2" stroke="var(--accent-primary)" strokeWidth="2.2" fill="var(--accent-primary)" fillOpacity="0.1" />
      {/* 3 rolos inferiores (deslocados entre os superiores) */}
      <circle cx="13" cy="35" r="4.5" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
      <circle cx="13" cy="35" r="1.8" fill="currentColor" fillOpacity="0.25" />
      <circle cx="24" cy="35" r="4.5" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
      <circle cx="24" cy="35" r="1.8" fill="currentColor" fillOpacity="0.25" />
      <circle cx="35" cy="35" r="4.5" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
      <circle cx="35" cy="35" r="1.8" fill="currentColor" fillOpacity="0.25" />
      {/* Seta de saída */}
      <path d="M42 24H46M43 21L46 24L43 27" stroke="var(--accent-primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Seta de navegação — rodapé dos cards
   ───────────────────────────────────────────────────────────── */
export function IconArrowRight({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 12H19M19 12L13 6M19 12L13 18"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
