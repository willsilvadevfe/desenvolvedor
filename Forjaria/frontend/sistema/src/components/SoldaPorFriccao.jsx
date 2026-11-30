import { useRef, useState } from "react";
import "./CortarHaste.css";
import { validarCamposIdentificacao } from "./validarCamposIdentificacao";

function SoldaPorFriccao({ onVoltar }) {
  const [resultado, setResultado] = useState("");
  const equipamentoRef = useRef(null);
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

    if (!equipamentoRef.current.reportValidity()) {
      return;
    }

    setResultado(`Inspeção ${decisao.toLowerCase()} registrada.`);
  };

  return (
    <section className="cortar-haste" aria-labelledby="solda-friccao-title">
      <div className="cortar-haste__heading">
        <div>
          <span className="cortar-haste__eyebrow">35F</span>
          <h2 id="solda-friccao-title">
            Aprovação — Solda por fricção 35F
          </h2>
          <p>Preencha os dados do formulário para registrar a aprovação.</p>
        </div>
      </div>

      <form ref={formularioRef} className="cortar-haste__form">
        <label className="cortar-haste__field cortar-haste__equipment-selector">
          <span>
            Equipamento a ser aprovado <strong>(obrigatório)</strong>
          </span>
          <select
            ref={equipamentoRef}
            name="equipamento"
            defaultValue=""
            required
          >
            <option value="" disabled>
              Selecione a célula
            </option>
            <option value="Célula 1">Célula 1</option>
            <option value="Célula 2">Célula 2</option>
            <option value="Célula 3">Célula 3</option>
            <option value="Célula 4">Célula 4</option>
            <option value="Célula 5">Célula 5</option>
            <option value="Célula 6">Célula 6</option>
            <option value="Célula 7">Célula 7</option>
            <option value="Célula 7.1">Célula 7.1</option>
            <option value="Célula 7.2">Célula 7.2</option>
            <option value="Célula 8">Célula 8</option>
            <option value="Célula 8.1">Célula 8.1</option>
            <option value="Célula 8.2">Célula 8.2</option>
            <option value="Célula 9">Célula 9</option>
            <option value="Célula 10">Célula 10</option>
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
            <span>Comprimento face/ponta</span>
            <input
              type="number"
              name="comprimentoFacePonta"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Comprimento face/solda</span>
            <input
              type="number"
              name="comprimentoFaceSolda"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Diâmetro do flash</span>
            <input
              type="number"
              name="diametroFlash"
              min="0"
              step="0.01"
              onChange={limitarCasasDecimais}
            />
          </label>

          <label className="cortar-haste__field">
            <span>Alinhamento da haste/solda</span>
            <input
              type="number"
              name="alinhamentoHasteSolda"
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

export default SoldaPorFriccao;
