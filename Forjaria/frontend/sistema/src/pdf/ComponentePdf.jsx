import "./ComponentePdf.css";
import imagemSolda from "../assets/img/SoldaPorFriccao.png";

const CAMPOS_MEDICAO = [
  ["Comprimento face/ponta", "comprimentoFacePonta"],
  ["Comprimento face/solda", "comprimentoFaceSolda"],
  ["Diâmetro do flash", "diametroFlash"],
  ["Alinhamento da haste/solda", "alinhamentoHasteSolda"],
];

const exibirValor = (valor) => (valor ? valor : "—");

const FichaAprovacao = ({ aprovacao, dadosInspecao, dataAprovacao, copia }) => (
  <div className="ficha-aprovacao__copia">
    <div
      className="parent"
      id={`area-impressao-${copia}`}
      style={{ width: "100%", height: "100%", margin: 0 }}
    >
      <div className="div1">
        <div className="linha-setup">
          <span>Operação</span>
        </div>
        <div className="linha-setup">
          <p>Solda por fricção 35F</p>
        </div>
        <div className="linha-setup">
          <span>Válvula</span>
        </div>
        <div className="linha-setup">
          <p>{`${aprovacao.tipo} ${aprovacao.valvula}`}</p>
        </div>
        <div className="linha-setup">
          <span>Linha</span>
        </div>
        <div className="linha-setup">
          <p>{exibirValor(dadosInspecao.equipamento)}</p>
        </div>
        <div className="linha-setup">
          <span>Data</span>
        </div>
        <div className="linha-setup">
          <p>{dataAprovacao.toLocaleDateString("pt-BR")}</p>
        </div>
        <div className="linha-setup">
          <span>Hora</span>
        </div>
        <div className="linha-setup">
          <p>{dataAprovacao.toLocaleTimeString("pt-BR").slice(0, 5)}</p>
        </div>
        <div className="linha-setup">
          <span>Auditor</span>
        </div>
        <div className="linha-setup">
          <p>{exibirValor(aprovacao.auditor)}</p>
        </div>
        <div className="linha-setup">
          <span>DOC. REF. FIP</span>
        </div>
        <div className="linha-setup">
          <p>FIP 043</p>
        </div>
      </div>

      <div className="div2">
        <img src={imagemSolda} alt="Desenho técnico da solda por fricção 35F" />
      </div>

      <div className="div3">
        <strong>Caracteristicas Avaliadas</strong>
        {CAMPOS_MEDICAO.map(([rotulo, campo], indice) => (
          <div className="valores-aprovados" key={campo}>
            <span className="caracter-number">{indice + 1}</span>
            <span>{rotulo}</span>
            <p>{exibirValor(dadosInspecao[campo])}</p>
          </div>
        ))}
        <div className="visual" role="group" aria-label="Inspeção visual">
          <strong>Visual</strong>
          <label>
            <input
              type="radio"
              name={`visual-${copia}`}
              value="ok"
              checked={dadosInspecao.visual === "ok"}
              readOnly
            />
            &nbsp;OK
          </label>
          <label>
            <input
              type="radio"
              name={`visual-${copia}`}
              value="nok"
              checked={dadosInspecao.visual === "nok"}
              readOnly
            />
            &nbsp;NOK
          </label>
        </div>
      </div>

      <div className="div4">
        <span>Observações</span>
        <p>{exibirValor(dadosInspecao.observacao)}</p>
      </div>
    </div>
  </div>
);

const ComponentePdf = ({ aprovacao, dadosInspecao }) => {
  const dataAprovacao = new Date(aprovacao.createdAt);

  return (
    <section className="ficha-aprovacao" aria-label="Ficha de aprovação 35F">
      <style>
        {`@page { size: A4 landscape; margin: 8mm; }
        @media print {
          .app-shell { display: block !important; min-height: 0 !important; background: #fff !important; }
          .app-header { display: none !important; }
          .app-main { width: 100% !important; max-width: none !important; margin: 0 !important; padding: 0 !important; }
          .ficha-aprovacao {
            display: grid !important;
            grid-template-rows: repeat(2, minmax(0, 1fr));
            gap: 4mm;
            width: 281mm;
            height: 194mm;
            margin: 0 auto;
            padding: 0 !important;
            box-sizing: border-box;
          }
          .ficha-aprovacao__copia {
            min-width: 0;
            min-height: 0;
            break-inside: avoid;
            page-break-inside: avoid;
          }
          .ficha-aprovacao__copia .parent {
            width: 100% !important;
            height: 100% !important;
            margin: 0 !important;
          }
        }`}
      </style>
      {[1, 2].map((copia) => (
        <FichaAprovacao
          key={copia}
          aprovacao={aprovacao}
          dadosInspecao={dadosInspecao}
          dataAprovacao={dataAprovacao}
          copia={copia}
        />
      ))}
    </section>
  );
};

export default ComponentePdf;
