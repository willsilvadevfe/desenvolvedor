import { useRef, useState } from "react";
import "./CortarHaste.css";
import "./Forjar.css";
import { validarCamposIdentificacao } from "./validarCamposIdentificacao";

const OPCOES_MEDICAO = [
  "Altura da letra",
  "Ângulo do colarinho",
  "Ângulo do enchimento",
  "Ângulo do enchimento (2)",
  "Diâmetro da depressão",
  "Diâmetro da depressão (2)",
  "Diâmetro da letra",
  "Diâmetro interno (2)",
  "Empenamento da ponta",
  "Espessura da cabeça (2)",
  "Espessura da margem",
  "Excentricidade",
  "GAGE (1)",
  "GAGE (2)",
  "GAGE (3)",
  "Letra",
  "Oscilação",
  "Plano",
  "Profundidade da depressão",
  "Profundidade da depressão (2)",
  "Raio canal/solda",
  "Raio do enchimento",
  "Raio do enchimento (2)",
  "Raio do plano",
];

function Forjar({ onVoltar }) {
  const [resultado, setResultado] = useState("");
  const [medicoes, setMedicoes] = useState([{ id: 0, opcao: "", valor: "" }]);
  const proximoId = useRef(1);
  const prensaRef = useRef(null);
  const formularioRef = useRef(null);

  const limitarCasasDecimais = (event) => {
    const { value } = event.target;
    const parteDecimal = value.split(/[.,]/)[1];

    if (parteDecimal?.length > 2) {
      event.target.value = value.slice(0, -1);
    }
  };

  const handleDecisao = async (decisao) => {
    if (!(await validarCamposIdentificacao(formularioRef.current))) {
      return;
    }

    if (!prensaRef.current.reportValidity()) {
      return;
    }

    setResultado(`Inspeção ${decisao.toLowerCase()} registrada.`);
  };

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
          <select ref={prensaRef} name="prensa" defaultValue="" required>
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
                    <option value="">Selecione uma medição</option>
                    {OPCOES_MEDICAO.map((opcao) => (
                      <option key={opcao} value={opcao}>
                        {opcao}
                      </option>
                    ))}
                  </select>
                </label>
                {medicao.opcao && (
                  <label className="cortar-haste__field">
                    <span>Valor</span>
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

        {resultado && (
          <p className="cortar-haste__result" role="status">
            {resultado}
          </p>
        )}

        <div className="cortar-haste__actions">
          <button
            type="button"
            className="cortar-haste__button cortar-haste__button--approve"
            onClick={() => handleDecisao("Aprovada")}
          >
            Aprovar
          </button>
          <button
            type="button"
            className="cortar-haste__button cortar-haste__button--reject"
            onClick={() => handleDecisao("Rejeitada")}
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
