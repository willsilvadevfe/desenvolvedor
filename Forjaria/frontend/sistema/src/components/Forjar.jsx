import { useEffect, useRef, useState } from "react";
import Swal from "./sweetAlert";
import "./CortarHaste.css";
import "./Forjar.css";
import { mostrarAlertaPdf, registrarAprovacao } from "./registrarAprovacao";
import ComponentePdf from "../pdf/ComponentePdf";

const OPCOES_MEDICAO = [
  "Altura da letra",
  "Ângulo do colarinho",
  "Ângulo do enchimento (2)",
  "Ângulo do enchimento (3)",
  "Diâmetro da depressão",
  "Diâmetro da depressão (2)",
  "Diâmetro da depressão (3)",
  "Diâmetro da letra",
  "Diâmetro interno (2)",
  "Diâmetro interno (3)",
  "Empenamento da ponta",
  "Espessura da cabeça (2)",
  "Espessura da cabeça (3)",
  "Espessura da margem",
  "Espessura do filete",
  "Excentricidade da depressão",
  "GAGE(1)",
  "GAGE(2)",
  "GAGE(3)",
  "Letra gravada",
  "Oscilação espessura da cabeça",
  "Plano",
  "Profundidade da depressão",
  "Profundidade da depressão (2)",
  "Raio da depressão",
  "Raio da depressão (2)",
  "Raio da depressão (3)",
  "Raio canal/solda",
  "Raio do enchimento",
  "Raio do enchimento (2)",
  "Raio do plano",
];

function Forjar({ onVoltar }) {
  const [medicoes, setMedicoes] = useState([{ id: 0, opcao: "", valor: "" }]);
  const proximoId = useRef(1);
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
        ? {
            ...Object.fromEntries(
              new FormData(formularioRef.current).entries(),
            ),
            medicoesAdicionais: medicoes
              .filter((medicao) => medicao.opcao)
              .map(({ opcao, valor }) => ({ rotulo: opcao, valor })),
          }
        : null;
    const aprovada = await registrarAprovacao(
      formularioRef.current,
      decisao,
      undefined,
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
          "FIP004",
          "Forjar",
          `Aprovacao${aprovada.id}`,
          nomeSeguro(camposInspecao.prensa),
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
          modelo="forjar"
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

  const adicionarMedicao = () => {
    const id = proximoId.current;
    proximoId.current += 1;
    setMedicoes((atuais) => [...atuais, { id, opcao: "", valor: "" }]);
  };

  const atualizarOpcao = (id, opcao) => {
    setMedicoes((atuais) =>
      atuais.map((medicao) =>
        medicao.id === id ? { ...medicao, opcao, valor: "" } : medicao,
      ),
    );
  };

  const atualizarValor = (id, valor) => {
    setMedicoes((atuais) =>
      atuais.map((medicao) =>
        medicao.id === id ? { ...medicao, valor } : medicao,
      ),
    );
  };

  const removerMedicao = (id) => {
    setMedicoes((atuais) => atuais.filter((medicao) => medicao.id !== id));
  };

  return (
    <section className="cortar-haste forjar" aria-labelledby="forjar-title">
      <div className="cortar-haste__heading">
        <div>
          <span className="cortar-haste__eyebrow">FIP 004</span>
          <h2 id="forjar-title">Aprovação — Prensa</h2>
          <p>Preencha os dados do formulário para registrar a aprovação.</p>
        </div>
      </div>

      <form ref={formularioRef} className="cortar-haste__form">
        <label className="cortar-haste__field cortar-haste__equipment-selector">
          <span>
            Prensa a ser aprovada <strong>(obrigatório)</strong>
          </span>
          <select name="prensa" defaultValue="" required>
            <option value="" disabled>
              Selecione a prensa
            </option>
            <option value="Prensa 1">Prensa 1</option>
            <option value="Prensa 2">Prensa 2</option>
            <option value="Prensa 3">Prensa 3</option>
            <option value="Prensa 4">Prensa 4</option>
            <option value="Prensa 5">Prensa 5</option>
            <option value="Prensa 6">Prensa 6</option>
            <option value="Prensa 6 (Operador)">Prensa 6 (Operador)</option>
            <option value="Prensa 6 (Robo)">Prensa 6 (Robo)</option>
            <option value="Prensa 7">Prensa 7</option>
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
            <span>Diâmetro da cabeça</span>
            <input
              type="number"
              name="diametroCabeca"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Diâmetro interno</span>
            <input
              type="number"
              name="diametroInterno"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Diâmetro da haste</span>
            <input
              type="number"
              name="diametroHaste"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Diâmetro do colarinho</span>
            <input
              type="number"
              name="diametroColarinho"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Ângulo da sede</span>
            <input type="text" name="anguloSede" />
          </label>

          <label className="cortar-haste__field">
            <span>Comprimento do paralelo</span>
            <input
              type="number"
              name="comprimentoParalelo"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Comprimento mínimo forjado</span>
            <input
              type="number"
              name="comprimentoMinimoForjado"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Espessura da cabeça</span>
            <input
              type="number"
              name="espessuraCabeca"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Ângulo do enchimento</span>
            <input type="text" name="anguloEnchimento" />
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

        <fieldset className="forjar__measurements">
          <legend>Medições adicionais</legend>
          <div className="forjar__measurement-list">
            {medicoes.map((medicao, indice) => (
              <div className="forjar__measurement" key={medicao.id}>
                <label className="cortar-haste__field">
                  <span className="forjar__visually-hidden">
                    Medição adicional {indice + 1}
                  </span>
                  <select
                    name={`medicaoAdicional${indice + 1}`}
                    value={medicao.opcao}
                    onChange={(event) =>
                      atualizarOpcao(medicao.id, event.target.value)
                    }
                  >
                    <option value="">Selecione uma caracteristica</option>
                    {OPCOES_MEDICAO.map((opcao) => (
                      <option key={opcao} value={opcao}>
                        {opcao}
                      </option>
                    ))}
                  </select>
                </label>
                {medicao.opcao && (
                  <label className="cortar-haste__field">
                    <span>Valor encontrado</span>
                    <input
                      type="text"
                      name={`valorMedicaoAdicional${indice + 1}`}
                      value={medicao.valor}
                      onChange={(event) =>
                        atualizarValor(medicao.id, event.target.value)
                      }
                    />
                  </label>
                )}
                <button
                  type="button"
                  className="forjar__remove-button"
                  onClick={() => removerMedicao(medicao.id)}
                  aria-label={`Excluir medição adicional ${indice + 1}`}
                >
                  Excluir
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="forjar__add-button"
            onClick={adicionarMedicao}
          >
            Adicionar campo
          </button>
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

export default Forjar;
