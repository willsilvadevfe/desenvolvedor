/**
 * Ícones SVG industriais — processos de forjamento de aço e corte
 * Redesenhados com maior detalhe técnico e legibilidade visual.
 */

const svg48 = {
  viewBox: "0 0 48 48",
  fill: "none",
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": "true",
};

/* ─────────────────────────────────────────────────────────────
   Escudo de Qualidade — cabeçalho
   ───────────────────────────────────────────────────────────── */
export function IconQualityShield({ className = "" }) {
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
export function IconCortarHaste({ className = "" }) {
  // Ciclo completo em 3.2s. Todos os elementos usam a mesma duração para ficarem sincronizados.
  const D = "3.2s";

  // Disco serrilhado visto de frente: dentes em forma de serra ao redor do contorno
  const N = 14; // quantidade de dentes
  const R_RAIZ = 7.5; // raio na base do dente
  const R_PONTA = 9.8; // raio na ponta do dente
  const polar = (graus, r) => {
    const rad = (graus * Math.PI) / 180;
    return `${(r * Math.cos(rad)).toFixed(2)} ${(r * Math.sin(rad)).toFixed(2)}`;
  };
  const passo = 360 / N;
  const dentes =
    Array.from({ length: N }, (_, i) => {
      const base = i * passo;
      return `${i === 0 ? "M" : "L"}${polar(base, R_RAIZ)}L${polar(base + passo * 0.75, R_PONTA)}`;
    }).join("") + "Z";

  return (
    <svg {...svg48} className={className}>
      {/* Haste principal: entra pela esquerda (avanço) e é cortada na posição do disco */}
      <rect
        x="-4"
        y="20"
        width="28"
        height="8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.07"
      >
        <animate
          attributeName="width"
          values="28;40;40;28;28"
          keyTimes="0;0.2;0.48;0.481;1"
          dur={D}
          repeatCount="indefinite"
        />
      </rect>

      {/* Furos da haste: deslizam junto com a haste (reset invisível no corte) */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 0;12 0;12 0;0 0;0 0"
          keyTimes="0;0.2;0.48;0.481;1"
          dur={D}
          repeatCount="indefinite"
        />
        <circle
          cx="-6"
          cy="24"
          r="2.5"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
        <circle
          cx="6"
          cy="24"
          r="2.5"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
        <circle
          cx="18"
          cy="24"
          r="2.5"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
      </g>

      {/* Peça cortada: aparece no corte, cai na mesa, desliza para a direita e some */}
      <g opacity="0">
        <animate
          attributeName="opacity"
          values="0;0;1;1;0;0"
          keyTimes="0;0.48;0.481;0.78;0.86;1"
          dur={D}
          repeatCount="indefinite"
        />
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 0;0 0;0 6;0 6;14 6;14 6"
          keyTimes="0;0.58;0.66;0.68;0.84;1"
          dur={D}
          repeatCount="indefinite"
        />
        <rect
          x="24"
          y="20"
          width="12"
          height="8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity="0.07"
        />
        <circle
          cx="30"
          cy="24"
          r="2.5"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
      </g>

      {/* Disco de corte: desce, corta, sobe — girando o tempo todo, com a serra virada para a tela */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="24 10;24 10;24 23;24 23;24 10;24 10"
          keyTimes="0;0.24;0.54;0.58;0.8;1"
          dur={D}
          repeatCount="indefinite"
        />
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 0 0"
            to="360 0 0"
            dur="0.8s"
            repeatCount="indefinite"
          />
          {/* Corpo do disco com dentes de serra */}
          <path
            d={dentes}
            fill="var(--accent-primary)"
            fillOpacity="0.2"
            stroke="var(--accent-primary)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Furos de alívio, para evidenciar a rotação */}
          <circle
            cx="0"
            cy="-4.8"
            r="1"
            fill="var(--accent-primary)"
            fillOpacity="0.6"
          />
          <circle
            cx="4.16"
            cy="2.4"
            r="1"
            fill="var(--accent-primary)"
            fillOpacity="0.6"
          />
          <circle
            cx="-4.16"
            cy="2.4"
            r="1"
            fill="var(--accent-primary)"
            fillOpacity="0.6"
          />
          {/* Cubo central */}
          <circle
            r="2.2"
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="1.4"
          />
          <circle r="0.8" fill="var(--accent-primary)" />
        </g>
      </g>

      {/* Faíscas: piscam enquanto os dentes cortam a haste */}
      <path
        d="M16 29.5L12 33M32 29.5L36 33M21 32L19 33.5M27 32L29 33.5"
        stroke="var(--accent-primary)"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0"
      >
        <animate
          attributeName="opacity"
          values="0;0;1;0.3;1;0.3;1;0;0"
          keyTimes="0;0.34;0.38;0.44;0.5;0.56;0.62;0.68;1"
          dur={D}
          repeatCount="indefinite"
        />
      </path>

      {/* Mesa de apoio */}
      <rect
        x="6"
        y="34"
        width="36"
        height="3"
        rx="1.5"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Cortar Tarugo — Federal
   Disco de corte abrasivo seccionando tarugo maciço de aço
   ───────────────────────────────────────────────────────────── */
export function IconCortarTarugo({ className = "" }) {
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
      <path
        d="M11 13L11 35"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="2 2"
      />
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
      <circle
        cx="24"
        cy="10"
        r="8"
        stroke="var(--accent-primary)"
        strokeWidth="2.2"
        fill="var(--accent-primary)"
        fillOpacity="0.08"
      />
      <circle cx="24" cy="10" r="2" fill="var(--accent-primary)" />
      {/* Ranhuras do disco */}
      <line
        x1="24"
        y1="2"
        x2="24"
        y2="6"
        stroke="var(--accent-primary)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="24"
        y1="14"
        x2="24"
        y2="18"
        stroke="var(--accent-primary)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="16"
        y1="10"
        x2="20"
        y2="10"
        stroke="var(--accent-primary)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="28"
        y1="10"
        x2="32"
        y2="10"
        stroke="var(--accent-primary)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Linha de corte descendente */}
      <line
        x1="24"
        y1="18"
        x2="24"
        y2="38"
        stroke="var(--accent-primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Faíscas na zona de contato */}
      <path
        d="M20 24L17 28M28 24L31 28M22 26L19 32M26 26L29 32"
        stroke="var(--accent-primary)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Prensa
   Pistão hidráulico descendo sobre peça aquecida em matriz
   ───────────────────────────────────────────────────────────── */
export function IconPrensa({ className = "" }) {
  // Ciclo completo em 3.6s. Todos os elementos usam a mesma duração para ficarem sincronizados.
  const D = "3.6s";

  // Linha do tempo do ciclo (fração de D):
  // 0.00–0.24  peça quente parada na matriz, prensa recuada
  // 0.24–0.40  prensa desce | 0.30 toca a peça e começa a forjar (achata e alarga)
  // 0.40–0.50  prensa mantém a pressão (impacto + faíscas)
  // 0.50–0.62  prensa sobe
  // 0.64–0.78  peça forjada sai para a direita
  // 0.78–0.94  nova peça quente entra pela esquerda
  const KT_PRENSA = "0;0.24;0.40;0.50;0.62;1";

  return (
    <svg {...svg48} className={className}>
      {/* Tremor leve de toda a estrutura no momento do impacto */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 0;0 0;0 0.6;0 0;0 0"
          keyTimes="0;0.38;0.40;0.45;1"
          dur={D}
          repeatCount="indefinite"
        />

        {/* Viga superior / cabeçote */}
        <rect
          x="6"
          y="4"
          width="36"
          height="5"
          rx="2"
          fill="currentColor"
          fillOpacity="0.15"
          stroke="currentColor"
          strokeWidth="2"
        />

        {/* Cilindro hidráulico */}
        <rect
          x="20"
          y="9"
          width="8"
          height="10"
          rx="1"
          stroke="currentColor"
          strokeWidth="2"
          fill="currentColor"
          fillOpacity="0.07"
        />

        {/* Matriz / bigorna */}
        <path
          d="M9 34H39V40H33V44H15V40H9V34Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity="0.1"
        />

        {/* Peça aquecida: entra, é forjada (achata e alarga), esfria e sai */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0;0 0;40 0;-40 0;0 0;0 0"
            keyTimes="0;0.64;0.78;0.781;0.94;1"
            dur={D}
            repeatCount="indefinite"
          />

          {/* Ondas de calor: sobem ao lado da peça enquanto ela está parada, somem durante a forja */}
          <g opacity="1">
            <animate
              attributeName="opacity"
              values="1;1;0;0;1;1"
              keyTimes="0;0.22;0.30;0.78;0.781;1"
              dur={D}
              repeatCount="indefinite"
            />
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0;0 -2.5"
                dur="0.9s"
                repeatCount="indefinite"
              />
              <path
                d="M10 27C10 25.5 12 25.5 12 27M13 25C13 23 15 23 15 25M38 27C38 25.5 36 25.5 36 27M35 25C35 23 33 23 33 25"
                stroke="var(--accent-primary)"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
              >
                <animate
                  attributeName="opacity"
                  values="0;1;0"
                  dur="0.9s"
                  repeatCount="indefinite"
                />
              </path>
            </g>
          </g>

          {/* Ponto de ancoragem na base da peça (24, 34): a escala parte daqui */}
          <g transform="translate(24 34)">
            <g>
              <animateTransform
                attributeName="transform"
                type="scale"
                values="1 1;1 1;1.3 0.5;1.3 0.5;1 1;1 1"
                keyTimes="0;0.30;0.40;0.78;0.781;1"
                dur={D}
                repeatCount="indefinite"
              />
              <rect
                x="-11"
                y="-5"
                width="22"
                height="5"
                rx="1.5"
                fill="var(--accent-primary)"
                fillOpacity="0.45"
                stroke="var(--accent-primary)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              >
                {/* Brilho máximo na forja, depois esfria */}
                <animate
                  attributeName="fill-opacity"
                  values="0.45;0.45;0.65;0.15;0.45;0.45"
                  keyTimes="0;0.30;0.40;0.78;0.781;1"
                  dur={D}
                  repeatCount="indefinite"
                />
              </rect>
            </g>
          </g>
        </g>

        {/* Conjunto móvel da prensa: haste interna, pistão, haste e ferramenta superior */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0;0 0;0 4;0 4;0 0;0 0"
            keyTimes={KT_PRENSA}
            dur={D}
            repeatCount="indefinite"
          />
          {/* Haste interna: sai de dentro do cilindro conforme a prensa desce */}
          <line
            x1="24"
            y1="13"
            x2="24"
            y2="19"
            stroke="var(--accent-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Pistão */}
          <rect
            x="17"
            y="19"
            width="14"
            height="4"
            rx="1"
            fill="var(--accent-primary)"
            fillOpacity="0.25"
            stroke="var(--accent-primary)"
            strokeWidth="2"
          />
          {/* Haste do pistão */}
          <line
            x1="24"
            y1="23"
            x2="24"
            y2="25"
            stroke="var(--accent-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Ferramenta superior (estampo) */}
          <rect
            x="16"
            y="25"
            width="16"
            height="2.5"
            rx="1"
            fill="currentColor"
            fillOpacity="0.15"
            stroke="currentColor"
            strokeWidth="2"
          />
        </g>

        {/* Faíscas do impacto: saem pelas laterais da peça */}
        <g opacity="0">
          <animate
            attributeName="opacity"
            values="0;0;1;0;0"
            keyTimes="0;0.30;0.33;0.46;1"
            dur={D}
            repeatCount="indefinite"
          />
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0;0 0;-2.5 -1.5;-2.5 -1.5"
            keyTimes="0;0.30;0.46;1"
            dur={D}
            repeatCount="indefinite"
          />
          <path
            d="M9 32L6.5 31M9.5 30L7.5 28"
            stroke="var(--accent-primary)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
        <g opacity="0">
          <animate
            attributeName="opacity"
            values="0;0;1;0;0"
            keyTimes="0;0.30;0.33;0.46;1"
            dur={D}
            repeatCount="indefinite"
          />
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0;0 0;2.5 -1.5;2.5 -1.5"
            keyTimes="0;0.30;0.46;1"
            dur={D}
            repeatCount="indefinite"
          />
          <path
            d="M39 32L41.5 31M38.5 30L40.5 28"
            stroke="var(--accent-primary)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>

        {/* Setas de força: acendem enquanto a prensa está pressionando */}
        <path
          d="M9 16L6 19M39 16L42 19"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.35"
        >
          <animate
            attributeName="opacity"
            values="0.35;0.35;1;1;0.35;0.35"
            keyTimes={KT_PRENSA}
            dur={D}
            repeatCount="indefinite"
          />
        </path>
      </g>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Corte de Comprimento — 2RC
   Barra com régua calibrada e corte dimensional preciso
   ───────────────────────────────────────────────────────────── */
export function IconCorteComprimento({ className = "" }) {
  return (
    <svg {...svg48} className={className}>
      {/* Régua de medição superior */}
      <rect
        x="5"
        y="6"
        width="38"
        height="6"
        rx="1"
        stroke="currentColor"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.06"
      />
      {/* Marcações da régua */}
      <line
        x1="9"
        y1="6"
        x2="9"
        y2="12"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <line
        x1="17"
        y1="8"
        x2="17"
        y2="12"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <line
        x1="25"
        y1="6"
        x2="25"
        y2="12"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <line
        x1="33"
        y1="8"
        x2="33"
        y2="12"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <line
        x1="41"
        y1="6"
        x2="41"
        y2="12"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Barra principal sendo cortada */}
      <rect
        x="5"
        y="19"
        width="22"
        height="11"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.07"
      />
      {/* Detalhe de seção transversal */}
      <rect
        x="5"
        y="22"
        width="22"
        height="5"
        rx="1"
        fill="currentColor"
        fillOpacity="0.1"
      />
      {/* Fragmento cortado */}
      <rect
        x="30"
        y="19"
        width="13"
        height="11"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="3 2"
        fill="currentColor"
        fillOpacity="0.04"
      />
      {/* Lâmina de corte de precisão */}
      <line
        x1="27.5"
        y1="13"
        x2="27.5"
        y2="38"
        stroke="var(--accent-primary)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Triangulo indicador de corte */}
      <path d="M24 36L27.5 42L31 36Z" fill="var(--accent-primary)" />
      {/* Cota de dimensão */}
      <path
        d="M5 36H22M5 33V39M22 33V39"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Solda por Fricção — 35F
   Dois eixos pressionados em rotação gerando fusão por calor
   ───────────────────────────────────────────────────────────── */
export function IconSoldaFriccao({ className = "" }) {
  return (
    <svg {...svg48} className={className}>
      {/* Eixo esquerdo */}
      <rect
        x="3"
        y="18"
        width="18"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.07"
      />
      {/* Detalhe de ranhuramento no eixo esquerdo */}
      <line
        x1="8"
        y1="18"
        x2="8"
        y2="30"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="1.5 2"
      />
      <line
        x1="13"
        y1="18"
        x2="13"
        y2="30"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="1.5 2"
      />
      {/* Eixo direito */}
      <rect
        x="27"
        y="18"
        width="18"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.07"
      />
      <line
        x1="35"
        y1="18"
        x2="35"
        y2="30"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="1.5 2"
      />
      <line
        x1="40"
        y1="18"
        x2="40"
        y2="30"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="1.5 2"
      />
      {/* Zona de fusão / cordão de solda */}
      <rect
        x="21"
        y="15"
        width="6"
        height="18"
        rx="2"
        fill="var(--accent-primary)"
        fillOpacity="0.25"
        stroke="var(--accent-primary)"
        strokeWidth="2"
      />
      {/* Rebarbas de solda por fricção */}
      <path
        d="M21 20C19 18 17 20 19 22M27 20C29 18 31 20 29 22M21 28C19 26 17 28 19 30M27 28C29 26 31 28 29 30"
        stroke="var(--accent-primary)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Seta de rotação esquerda */}
      <path
        d="M7 13C7 9 15 9 15 13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M15 13L13 11M15 13L17 11"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Faíscas de calor */}
      <path
        d="M24 10V14M20 11.5L23 13.5M28 11.5L25 13.5"
        stroke="var(--accent-primary)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M24 34V38M20 36.5L23 34.5M28 36.5L25 34.5"
        stroke="var(--accent-primary)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Endireitamento Prutton
   Barra deformada sendo pressionada entre 3 rolos de calibração
   ───────────────────────────────────────────────────────────── */
// ---------------------------------------------------------------
// Geometria da haste (calculada uma única vez, fora do componente)
// ---------------------------------------------------------------
const DUR = 3.6; // duração do ciclo em segundos

const RAIO_ROLO = 6;
// Distância percorrida = 2 voltas completas dos rolos (rolagem sem escorregar).
// Assim a haste anda exatamente o que os rolos giram, e o loop fecha sem salto.
const PERCURSO = 4 * Math.PI * RAIO_ROLO; // ≈ 75,4
const COMPR = PERCURSO - 48; // comprimento da haste (≈ 27,4)

const ESPESSURA = 3; // meia espessura da haste (haste de 6 de altura)
const AMP = 2.6; // amplitude do empenamento
const ONDA = 20; // comprimento de onda do empenamento
const PONTOS = 20; // pontos por borda
const QUADROS = 60; // quadros da animação

// 1 = totalmente torta, 0 = totalmente reta (endireita entre x=10 e x=34)
const empenamento = (x) => {
  const t = Math.min(1, Math.max(0, (x - 10) / 24));
  return 1 - t * t * (3 - 2 * t);
};

// Posição vertical do eixo da haste no ponto "s" (coordenada do material)
const eixoY = (s, deslocamento) =>
  24 + AMP * Math.sin((2 * Math.PI * s) / ONDA) * empenamento(s + deslocamento);

// Contorno da haste (polígono fechado) para cada quadro
const QUADROS_HASTE = Array.from({ length: QUADROS + 1 }, (_, i) => {
  const deslocamento = -COMPR + (PERCURSO * i) / QUADROS;
  const topo = [];
  const base = [];

  for (let j = 0; j <= PONTOS; j++) {
    const s = (COMPR * j) / PONTOS;
    const x = s + deslocamento;
    const y = eixoY(s, deslocamento);
    // Inclinação local para calcular a normal e manter a espessura constante
    const k =
      (eixoY(s + 0.01, deslocamento) - eixoY(s - 0.01, deslocamento)) / 0.02;
    const m = Math.sqrt(1 + k * k);
    topo.push([x + (ESPESSURA * k) / m, y - ESPESSURA / m]);
    base.push([x - (ESPESSURA * k) / m, y + ESPESSURA / m]);
  }

  const pts = [...topo, ...base.reverse()];
  return (
    pts
      .map(
        ([x, y], idx) =>
          `${idx === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`,
      )
      .join("") + "Z"
  );
});

const VALORES_HASTE = QUADROS_HASTE.join(";");

// Rolo com cubo e raios, para a rotação ficar visível
function Rolo({ cx, cy, sentido, dur }) {
  return (
    <>
      <circle
        cx={cx}
        cy={cy}
        r={RAIO_ROLO}
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <g transform={`translate(${cx} ${cy})`}>
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 0 0"
            to={`${360 * sentido} 0 0`}
            dur={dur}
            repeatCount="indefinite"
          />
          <circle r="2" fill="currentColor" fillOpacity="0.3" />
          <path
            d="M0 -2V-4.2M1.73 1L3.64 2.1M-1.73 1L-3.64 2.1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      </g>
    </>
  );
}

export function IconEndireitamentoPrutton({ className = "" }) {
  const D = `${DUR}s`;
  const metade = `${DUR / 2}s`; // 2 voltas por ciclo

  return (
    <svg {...svg48} className={className}>
      <defs>
        <clipPath id="clip-endireitamento-prutton">
          <rect x="0" y="0" width="48" height="48" />
        </clipPath>
      </defs>

      {/* Haste: entra torta pela esquerda, é endireitada pelos rolos e sai reta pela direita */}
      <g clipPath="url(#clip-endireitamento-prutton)">
        <path
          d={QUADROS_HASTE[0]}
          stroke="var(--accent-primary)"
          strokeWidth="2.2"
          strokeLinejoin="round"
          fill="var(--accent-primary)"
          fillOpacity="0.1"
        >
          <animate
            attributeName="d"
            values={VALORES_HASTE}
            dur={D}
            repeatCount="indefinite"
          />
        </path>
      </g>

      {/* Rolos superiores (giram no sentido anti-horário) */}
      <Rolo cx={14} cy={12} sentido={-1} dur={metade} />
      <Rolo cx={34} cy={12} sentido={-1} dur={metade} />

      {/* Rolo inferior central (gira no sentido horário) — pressão de endireitamento */}
      <Rolo cx={24} cy={36} sentido={1} dur={metade} />

      {/* Seta de pressão vertical: pulsa de acordo com a ação do rolo */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 0;0 -1.5;0 0"
          dur={`${DUR / 3}s`}
          repeatCount="indefinite"
        />
        <path
          d="M24 42V46M22 44L24 46L26 44"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Endireitamento RD6
   Bateria de 6 rolos dispostos em dois conjuntos alternados
   ───────────────────────────────────────────────────────────── */
export function IconEndireitamentoRD6({ className = "" }) {
  return (
    <svg {...svg48} className={className}>
      {/* Trilhos guia laterais */}
      <rect
        x="3"
        y="3"
        width="3"
        height="42"
        rx="1.5"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="42"
        y="3"
        width="3"
        height="42"
        rx="1.5"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* 3 rolos superiores */}
      <circle
        cx="13"
        cy="13"
        r="4.5"
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <circle cx="13" cy="13" r="1.8" fill="currentColor" fillOpacity="0.25" />
      <circle
        cx="24"
        cy="13"
        r="4.5"
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <circle cx="24" cy="13" r="1.8" fill="currentColor" fillOpacity="0.25" />
      <circle
        cx="35"
        cy="13"
        r="4.5"
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <circle cx="35" cy="13" r="1.8" fill="currentColor" fillOpacity="0.25" />
      {/* Barra sendo processada — eixo retilíneo */}
      <rect
        x="6"
        y="21"
        width="36"
        height="6"
        rx="2"
        stroke="var(--accent-primary)"
        strokeWidth="2.2"
        fill="var(--accent-primary)"
        fillOpacity="0.1"
      />
      {/* 3 rolos inferiores (deslocados entre os superiores) */}
      <circle
        cx="13"
        cy="35"
        r="4.5"
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <circle cx="13" cy="35" r="1.8" fill="currentColor" fillOpacity="0.25" />
      <circle
        cx="24"
        cy="35"
        r="4.5"
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <circle cx="24" cy="35" r="1.8" fill="currentColor" fillOpacity="0.25" />
      <circle
        cx="35"
        cy="35"
        r="4.5"
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <circle cx="35" cy="35" r="1.8" fill="currentColor" fillOpacity="0.25" />
      {/* Seta de saída */}
      <path
        d="M42 24H46M43 21L46 24L43 27"
        stroke="var(--accent-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   Seta de navegação — rodapé dos cards
   ───────────────────────────────────────────────────────────── */
export function IconArrowRight({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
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
