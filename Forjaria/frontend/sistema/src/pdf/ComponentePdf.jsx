import "./ComponentePdf.css";
import imagemSolda from "../assets/img/SoldaPorFriccao.png";
import imagemCorteComprimento from "../assets/img/CortarComprimento.png";
import imagemCortarTarugo from "../assets/img/CortarTarugo.png";
import imagemCortarHaste from "../assets/img/CortarHaste.png";
import imagemEndireitamentoPrutton from "../assets/img/EndireitamentoPrutton.png";
import imagemEndireitamentoRD6 from "../assets/img/EndireitamentoRD6.png";
import imagemForjar from "../assets/img/Forjar.png";

const CONFIGURACOES_PDF = {
  soldaPorFriccao: {
    operacao: "Solda por fricção 35F",
    documento: "FIP 043",
    ariaLabel: "Ficha de aprovação 35F",
    imagem: imagemSolda,
    altImagem: "Desenho técnico da solda por fricção 35F",
    camposMedicao: [
      ["Comprimento face/ponta", "comprimentoFacePonta"],
      ["Comprimento face/solda", "comprimentoFaceSolda"],
      ["Diâmetro do flash", "diametroFlash"],
      ["Alinhamento da haste/solda", "alinhamentoHasteSolda"],
    ],
  },
  cortarComprimento: {
    operacao: "2RC",
    documento: "FIP 104",
    ariaLabel: "Ficha de aprovação 2RC",
    imagem: imagemCorteComprimento,
    altImagem: "Desenho técnico do corte de comprimento 2RC",
    camposMedicao: [
      ["Comprimento face/ponta", "comprimentoFacePonta"],
      ["Planicidade do topo", "planicidadeTopo"],
    ],
  },
  cortarTarugo: {
    operacao: "Cortar Tarugo",
    documento: "FIP 001",
    ariaLabel: "Ficha de aprovação de corte de tarugo",
    imagem: imagemCortarTarugo,
    altImagem: "Ilustração da operação de corte de tarugo",
    equipamentoNaLinha: "equipamento",
    camposMedicao: [
      ["Peso do tarugo", "pesoTarugo"],
      ["Espessura do entalhe", "espessuraEntalhe"],
    ],
  },
  cortarHaste: {
    operacao: "Cortar Haste",
    documento: "FIP 008",
    ariaLabel: "Ficha de aprovação de corte de haste 14H",
    imagem: imagemCortarHaste,
    altImagem: "Desenho técnico do corte de haste 14H",
    camposMedicao: [
      ["Comprimento da haste", "comprimento"],
      ["Diâmetro da haste", "diametro"],
      ["Alinhamento da haste", "alinhamentoHaste"],
      ["Aço", "aco"],
      ["Cor da barra", "corBarra"],
    ],
  },
  endireitamentoPrutton: {
    operacao: "Endireitamento",
    documento: "FIP 006",
    ariaLabel: "Ficha de aprovação de endireitamento Prutton",
    imagem: imagemEndireitamentoPrutton,
    altImagem: "Desenho técnico do endireitamento Prutton",
    camposMedicao: [
      ["Diâmetro da haste na área rolada", "diametroHasteAreaRolada"],
      ["Comprimento colarinho/área rolada", "comprimentoColarinhoAreaRolada"],
      ["Comprimento solda/área rolada", "comprimentoSoldaAreaRolada"],
      ["Alinhamento da haste meio", "alinhamentoHasteMeio"],
      ["Alinhamento da haste ponta", "alinhamentoHastePonta"],
      ["Batimento da sede", "batimentoSede"],
    ],
  },
  endireitamentoRD6: {
    operacao: "Endireitamento",
    documento: "FIP 007",
    ariaLabel: "Ficha de aprovação de endireitamento RD6",
    imagem: imagemEndireitamentoRD6,
    altImagem: "Desenho técnico do endireitamento RD6",
    camposMedicao: [
      ["Diâmetro da haste na área rolada", "diametroHasteAreaRolada"],
      ["Comprimento colarinho/área rolada", "comprimentoColarinhoAreaRolada"],
      ["Comprimento solda/área rolada", "comprimentoSoldaAreaRolada"],
      ["Alinhamento da haste", "alinhamentoHaste"],
      ["Batimento da sede", "batimentoSede"],
      ["Esquadro da face", "esquadroFace"],
    ],
  },
  forjar: {
    operacao: "Forjar",
    documento: "FIP 004",
    ariaLabel: "Ficha de aprovação de forjamento",
    imagem: imagemForjar,
    altImagem: "Desenho técnico da prensa de forjamento",
    camposMedicao: [
      ["Diâmetro da cabeça", "diametroCabeca"],
      ["Diâmetro interno", "diametroInterno"],
      ["Diâmetro da haste", "diametroHaste"],
      ["Diâmetro do colarinho", "diametroColarinho"],
      ["Ângulo da sede", "anguloSede"],
      ["Comprimento do paralelo", "comprimentoParalelo"],
      ["Comprimento mínimo forjado", "comprimentoMinimoForjado"],
      ["Espessura da cabeça", "espessuraCabeca"],
      ["Ângulo do enchimento", "anguloEnchimento"],
    ],
  },
};

const exibirValor = (valor) => (valor ? valor : "—");

const FichaAprovacao = ({
  aprovacao,
  dadosInspecao,
  dataAprovacao,
  copia,
  configuracao,
}) => {
  const camposMedicao = [
    ...configuracao.camposMedicao.map(([rotulo, campo]) => [
      rotulo,
      dadosInspecao[campo],
    ]),
    ...(dadosInspecao.medicoesAdicionais || []).map(({ rotulo, valor }) => [
      rotulo,
      valor,
    ]),
  ];

  return (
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
            <p>
              {exibirValor(
                configuracao.campoOperacao
                  ? dadosInspecao[configuracao.campoOperacao]
                  : configuracao.operacao,
              )}
            </p>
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
            <p>
              {configuracao.equipamentoNaLinha === false
                ? "—"
                : exibirValor(
                    dadosInspecao.equipamento || aprovacao.equipamento,
                  )}
            </p>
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
            <p>{configuracao.documento}</p>
          </div>
        </div>

        <div className="div2">
          <img src={configuracao.imagem} alt={configuracao.altImagem} />
        </div>

        <div className="div3">
          <strong>Caracteristicas Avaliadas</strong>
          {camposMedicao.map(([rotulo, valor], indice) => (
            <div className="valores-aprovados" key={`${rotulo}-${indice}`}>
              <span className="caracter-number">{indice + 1}</span>
              <span>{rotulo}</span>
              <p>{exibirValor(valor)}</p>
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
};

const ComponentePdf = ({
  aprovacao,
  dadosInspecao,
  modelo = "soldaPorFriccao",
}) => {
  const dataAprovacao = new Date(aprovacao.createdAt);
  const configuracao = CONFIGURACOES_PDF[modelo];
  const fichaForjarCompacta =
    modelo === "forjar" &&
    configuracao.camposMedicao.length +
      (dadosInspecao.medicoesAdicionais?.length || 0) >
      18;

  return (
    <section
      className={
        modelo === "forjar"
          ? `ficha-aprovacao ficha-aprovacao--forjar${fichaForjarCompacta ? " ficha-aprovacao--forjar-compacta" : ""}`
          : "ficha-aprovacao"
      }
      aria-label={configuracao.ariaLabel}
    >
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
          configuracao={configuracao}
        />
      ))}
    </section>
  );
};

export default ComponentePdf;
