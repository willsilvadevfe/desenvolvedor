import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import "./CortarHaste.css";
import {
  mostrarAlertaPdf,
  registrarAprovacao,
} from "./registrarAprovacao";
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
        iconColor: "#4ade80",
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
        didOpen: (popup) => {
          Object.assign(popup.style, {
            background: "linear-gradient(145deg, #1d2935 0%, #101820 100%)",
            border: "1px solid rgba(74, 222, 128, 0.35)",
            borderRadius: "24px",
            boxShadow:
              "0 24px 80px rgba(0, 0, 0, 0.5), 0 0 36px rgba(34, 197, 94, 0.14)",
            padding: "2rem",
          });
          popup.style.setProperty("--swal2-background", "#1d2935");
          Object.assign(popup.querySelector(".swal2-title").style, {
            color: "#f8fafc",
            fontSize: "1.65rem",
            fontWeight: "800",
            letterSpacing: "-0.03em",
          });
          Object.assign(popup.querySelector(".swal2-html-container").style, {
            color: "#cbd5e1",
            fontSize: "1rem",
            lineHeight: "1.6",
          });
          Object.assign(popup.querySelector(".swal2-icon").style, {
            borderColor: "rgba(74, 222, 128, 0.45)",
            filter: "drop-shadow(0 0 16px rgba(34, 197, 94, 0.35))",
          });
          Object.assign(popup.querySelector(".swal2-confirm").style, {
            background: "linear-gradient(135deg, #4ade80 0%, #15803d 100%)",
            border: "0",
            borderRadius: "999px",
            boxShadow: "0 8px 22px rgba(21, 128, 61, 0.3)",
            fontWeight: "750",
            padding: "0.8rem 1.5rem",
          });
          Object.assign(popup.querySelector(".swal2-cancel").style, {
            background: "linear-gradient(135deg, #334155 0%, #1e293b 100%)",
            border: "1px solid rgba(148, 163, 184, 0.25)",
            borderRadius: "999px",
            color: "#e2e8f0",
            fontWeight: "650",
            padding: "0.8rem 1.5rem",
          });
          popup.parentElement.style.backdropFilter = "blur(7px)";
        },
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

        await mostrarAlertaPdf({
          icon: resultado.erroImpressao ? "warning" : "success",
          title: resultado.erroImpressao
            ? "PDF salvo; impressão indisponível"
            : "PDF gerado",
          text: mensagemImpressao,
          confirmButtonColor: resultado.erroImpressao ? "#c2410c" : "#15803d",
        });
      } catch (error) {
        geracaoIniciadaRef.current = false;
        setErroPdf(error.message);
        await mostrarAlertaPdf({
          icon: "error",
          title: "A aprovação foi registrada, mas o PDF falhou",
          text: error.message,
          confirmButtonColor: "#c2410c",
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
