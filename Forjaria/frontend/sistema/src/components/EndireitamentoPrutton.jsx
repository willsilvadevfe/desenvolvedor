import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import "./CortarHaste.css";
import { registrarAprovacao } from "./registrarAprovacao";
import ComponentePdf from "../pdf/ComponentePdf";

function EndireitamentoPrutton({ onVoltar }) {
  const formularioRef = useRef(null);
  const geracaoIniciadaRef = useRef(false);
  const [dadosPdf, setDadosPdf] = useState(null);
  const [erroPdf, setErroPdf] = useState("");
  const [tentativaPdf, setTentativaPdf] = useState(0);

  const limitarCasasDecimais = (event) => {
    const { value } = event.target;
    const parteDecimal = value.split(/[.,]/)[1];

    if (parteDecimal?.length > 2) {
      event.target.value = value.slice(0, -1);
    }
  };

  const handleDecisao = async (decisao) => {
    if (decisao === "Aprovado") {
      if (!formularioRef.current.checkValidity()) {
        formularioRef.current.reportValidity();
        return;
      }

      let fecharModalConfirmacao;
      const modalConfirmacaoFechado = new Promise((resolve) => {
        fecharModalConfirmacao = resolve;
      });
      const confirmacao = await Swal.fire({
        icon: "question",
        title: "Confirmar aprovação",
        text: "Está tudo correto e deseja aprovar a peça?",
        showCancelButton: true,
        confirmButtonText: "Sim, aprovar peça",
        cancelButtonText: "Revisar",
        confirmButtonColor: "#15803d",
        cancelButtonColor: "#425468",
        reverseButtons: true,
        background: "#ffffff",
        color: "#111923",
        backdrop: "rgba(11, 17, 24, 0.68)",
        didClose: () => fecharModalConfirmacao(),
      });
      await modalConfirmacaoFechado;

      if (!confirmacao.isConfirmed) {
        return;
      }
    }

    const camposInspecao =
      decisao === "Aprovado"
        ? Object.fromEntries(new FormData(formularioRef.current).entries())
        : null;
    const aprovada = await registrarAprovacao(
      formularioRef.current,
      decisao,
      "Endireitamento Prutton",
      { mostrarSucesso: decisao !== "Aprovado" },
    );

    if (aprovada && decisao === "Aprovado") {
      const nomeSeguro = (valor) =>
        valor
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-zA-Z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      const nomeArquivo =
        [
          "FIP006",
          "EndireitamentoPrutton",
          `Aprovacao${aprovada.id}`,
          nomeSeguro(camposInspecao.equipamento),
          `${aprovada.tipo}${aprovada.valvula}`,
          Date.now(),
        ].join("_") + ".pdf";

      setDadosPdf({ aprovacao: aprovada, camposInspecao, nomeArquivo });
    } else if (aprovada) {
      onVoltar();
    }
  };

  useEffect(() => {
    if (!dadosPdf || geracaoIniciadaRef.current) {
      return;
    }

    geracaoIniciadaRef.current = true;
    setErroPdf("");

    const gerarEImprimir = async () => {
      try {
        if (!window.electronAPI?.pdf?.salvarEImprimir) {
          throw new Error("A função de geração de PDF não está disponível.");
        }

        const resultado = await window.electronAPI.pdf.salvarEImprimir({
          aprovacaoId: dadosPdf.aprovacao.id,
          nomeArquivo: dadosPdf.nomeArquivo,
        });
        const mensagemImpressao = resultado.erroImpressao
          ? `O PDF foi salvo em ${resultado.caminho}, mas a impressão falhou: ${resultado.erroImpressao}`
          : resultado.impresso
            ? `O PDF foi salvo em ${resultado.caminho} e a impressão foi concluída.`
            : `O PDF foi salvo em ${resultado.caminho}. A impressão foi cancelada ou não foi concluída.`;

        await Swal.fire({
          icon: resultado.erroImpressao ? "warning" : "success",
          title: resultado.erroImpressao
            ? "PDF salvo; impressão indisponível"
            : "PDF gerado",
          text: mensagemImpressao,
          confirmButtonText: "OK",
          confirmButtonColor: resultado.erroImpressao ? "#c2410c" : "#15803d",
          background: "#ffffff",
          color: "#111923",
          backdrop: "rgba(11, 17, 24, 0.62)",
        });
      } catch (error) {
        geracaoIniciadaRef.current = false;
        setErroPdf(error.message);
        await Swal.fire({
          icon: "error",
          title: "A aprovação foi registrada, mas o PDF falhou",
          text: error.message,
          confirmButtonText: "OK",
          confirmButtonColor: "#c2410c",
          background: "#ffffff",
          color: "#111923",
          backdrop: "rgba(11, 17, 24, 0.62)",
        });
      }
    };

    gerarEImprimir();
  }, [dadosPdf, tentativaPdf]);

  if (dadosPdf) {
    return (
      <>
        <ComponentePdf
          aprovacao={dadosPdf.aprovacao}
          dadosInspecao={dadosPdf.camposInspecao}
          modelo="endireitamentoPrutton"
        />
        <div className="cortar-haste__actions form">
          {erroPdf && (
            <button
              type="button"
              className="cortar-haste__button cortar-haste__button--approve"
              onClick={() => {
                geracaoIniciadaRef.current = false;
                setTentativaPdf((tentativa) => tentativa + 1);
              }}
            >
              Tentar gerar PDF novamente
            </button>
          )}
          <button
            type="button"
            className="cortar-haste__button cortar-haste__button--back"
            onClick={onVoltar}
          >
            Voltar
          </button>
        </div>
      </>
    );
  }

  return (
    <section
      className="cortar-haste"
      aria-labelledby="endireitamento-prutton-title"
    >
      <div className="cortar-haste__heading">
        <div>
          <span className="cortar-haste__eyebrow">FIP 006</span>
          <h2 id="endireitamento-prutton-title">
            Aprovação — Endireitamento Prutton
          </h2>
          <p>Preencha os dados do formulário para registrar a aprovação.</p>
        </div>
      </div>

      <form ref={formularioRef} className="cortar-haste__form">
        <label className="cortar-haste__field cortar-haste__equipment-selector">
          <span>
            Equipamento a ser aprovado <strong>(obrigatório)</strong>
          </span>
          <select name="equipamento" defaultValue="" required>
            <option value="" disabled>
              Selecione o equipamento
            </option>
            <option value="Prutton">Prutton</option>
            <option value="Prutton (1)">Prutton (1)</option>
            <option value="Prutton (2)">Prutton (2)</option>
          </select>
        </label>

        <div className="cortar-haste__fields">
          <label className="cortar-haste__field cortar-haste__field--required">
            <span>
              Tipo <strong>(obrigatório)</strong>
            </span>
            <select name="tipo" defaultValue="" required>
              <option value="" disabled>
                Selecione o tipo
              </option>
              <option value="V">V</option>
              <option value="VS">VS</option>
              <option value="XV">XV</option>
            </select>
          </label>

          <label className="cortar-haste__field cortar-haste__field--required">
            <span>
              Válvula <strong>(obrigatório)</strong>
            </span>
            <input
              type="number"
              name="valvula"
              min="0"
              max="9999"
              step="1"
              inputMode="numeric"
              required
              onChange={(event) => {
                if (event.target.value.length > 4) {
                  event.target.value = event.target.value.slice(0, 4);
                }
              }}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Diâmetro da haste na área rolada</span>
            <input
              type="number"
              name="diametroHasteAreaRolada"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Comprimento colarinho/área rolada</span>
            <input
              type="number"
              name="comprimentoColarinhoAreaRolada"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Comprimento solda/área rolada</span>
            <input
              type="number"
              name="comprimentoSoldaAreaRolada"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Alinhamento da haste meio</span>
            <input
              type="number"
              name="alinhamentoHasteMeio"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Alinhamento da haste ponta</span>
            <input
              type="number"
              name="alinhamentoHastePonta"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Batimento da sede</span>
            <input
              type="number"
              name="batimentoSede"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>
        </div>

        <fieldset className="cortar-haste__visual">
          <legend>Visual</legend>
          <label>
            <input type="radio" name="visual" value="ok" />
            <span>OK</span>
          </label>
          <label>
            <input type="radio" name="visual" value="nok" />
            <span>NOK</span>
          </label>
        </fieldset>

        <label className="cortar-haste__field cortar-haste__observation">
          <span>Observação</span>
          <textarea name="observacao" rows="4" />
        </label>

        <div className="cortar-haste__actions">
          <button
            type="button"
            className="cortar-haste__button cortar-haste__button--approve"
            onClick={() => handleDecisao("Aprovado")}
          >
            Aprovar
          </button>
          <button
            type="button"
            className="cortar-haste__button cortar-haste__button--reject"
            onClick={() => handleDecisao("Rejeitado")}
          >
            Rejeitar
          </button>
          <button
            type="button"
            className="cortar-haste__button cortar-haste__button--back"
            onClick={onVoltar}
          >
            Voltar
          </button>
        </div>
      </form>
    </section>
  );
}

export default EndireitamentoPrutton;
