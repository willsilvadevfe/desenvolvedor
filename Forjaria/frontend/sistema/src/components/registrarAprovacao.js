import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

export async function registrarAprovacao(
  formulario,
  status,
  equipamentoPadrao,
  { mostrarSucesso = true } = {},
) {
  const tipo = formulario.elements.namedItem("tipo");
  const valvula = formulario.elements.namedItem("valvula");
  const seletorEquipamento =
    formulario.elements.namedItem("equipamento") ||
    formulario.elements.namedItem("prensa");
  const campos = [
    { nome: "Tipo", elemento: tipo },
    { nome: "Válvula", elemento: valvula },
  ];

  if (seletorEquipamento) {
    campos.unshift({ nome: "Equipamento", elemento: seletorEquipamento });
  }

  const invalidos = campos.filter(
    ({ elemento }) => !elemento || !elemento.checkValidity(),
  );
  if (invalidos.length > 0) {
    await Swal.fire({
      icon: "warning",
      iconColor: "#d97706",
      title: "Campos obrigatórios",
      text: `Preencha corretamente: ${invalidos.map(({ nome }) => nome).join(", ")}.`,
      confirmButtonText: "OK",
      confirmButtonColor: "#ea580c",
      background: "#ffffff",
      color: "#111923",
      backdrop: "rgba(11, 17, 24, 0.62)",
    });
    invalidos[0].elemento?.focus();
    return false;
  }

  const equipamentoSelecionado = seletorEquipamento?.value.trim();
  const equipamento = equipamentoSelecionado
    ? equipamentoPadrao
      ? `${equipamentoPadrao} - ${equipamentoSelecionado}`
      : equipamentoSelecionado
    : equipamentoPadrao;

  const corDecisao = status === "Aprovado" ? "#15803d" : "#b91c1c";
  const fundoDecisao = status === "Aprovado" ? "#f0fdf4" : "#fef2f2";
  const nomeDecisao = status === "Aprovado" ? "aprovação" : "rejeição";
  let fecharModalCredenciais;
  const modalCredenciaisFechado = new Promise((resolve) => {
    fecharModalCredenciais = resolve;
  });
  const credenciais = await Swal.fire({
    icon: "question",
    iconColor: corDecisao,
    title: status === "Aprovado" ? "Confirmar aprovação" : "Confirmar rejeição",
    html: `
      <div style="text-align:left">
        <div style="margin:0 0 22px;padding:14px 16px;border:1px solid ${corDecisao}33;border-left:4px solid ${corDecisao};border-radius:10px;background:${fundoDecisao}">
          <strong style="display:block;margin-bottom:4px;color:#111923;font-size:14px">Autenticação do auditor</strong>
          <span style="display:block;color:#425468;font-size:13px;line-height:1.5">Informe suas credenciais para registrar a ${nomeDecisao} desta peça.</span>
        </div>
        <label for="aprovacao-login" style="display:block;margin:0 0 6px;color:#1c2836;font-size:13px;font-weight:600">Login <span style="color:#5c7087;font-weight:400">(ID do usuário)</span></label>
        <input id="aprovacao-login" type="text" inputmode="numeric" autocomplete="username" placeholder="Digite seu ID" style="display:block;width:100%;height:44px;margin:0 0 16px;padding:0 12px;border:1px solid #b8c4d1;border-radius:8px;background:#fff;color:#111923;font-size:14px;box-sizing:border-box;outline:none">
        <label for="aprovacao-senha" style="display:block;margin:0 0 6px;color:#1c2836;font-size:13px;font-weight:600">Senha</label>
        <input id="aprovacao-senha" type="password" autocomplete="current-password" placeholder="Digite sua senha" style="display:block;width:100%;height:44px;margin:0;padding:0 12px;border:1px solid #b8c4d1;border-radius:8px;background:#fff;color:#111923;font-size:14px;box-sizing:border-box;outline:none">
        <p style="margin:14px 0 0;color:#5c7087;font-size:12px;line-height:1.5">A ação ficará vinculada ao nome do auditor cadastrado.</p>
      </div>
    `,
    showCancelButton: true,
    confirmButtonText:
      status === "Aprovado" ? "Aprovar peça" : "Rejeitar peça",
    cancelButtonText: "Cancelar",
    confirmButtonColor: corDecisao,
    cancelButtonColor: "#425468",
    focusConfirm: false,
    reverseButtons: true,
    background: "#ffffff",
    color: "#111923",
    width: "450px",
    padding: "1.5rem",
    backdrop: "rgba(11, 17, 24, 0.68)",
    showCloseButton: true,
    didOpen: () => {
      const popup = Swal.getPopup();
      const loginInput = popup?.querySelector("#aprovacao-login");
      const senhaInput = popup?.querySelector("#aprovacao-senha");

      if (popup) {
        popup.style.borderRadius = "16px";
        popup.style.boxShadow = "0 20px 60px rgba(11, 17, 24, 0.24)";
      }

      [loginInput, senhaInput].forEach((input) => {
        if (!input) return;
        input.addEventListener("focus", () => {
          input.style.borderColor = corDecisao;
          input.style.boxShadow = `0 0 0 3px ${corDecisao}22`;
        });
        input.addEventListener("blur", () => {
          input.style.borderColor = "#b8c4d1";
          input.style.boxShadow = "none";
        });
      });

      loginInput?.focus();
    },
    didClose: () => fecharModalCredenciais(),
    preConfirm: () => {
      const popup = Swal.getPopup();
      const login = popup
        ?.querySelector("#aprovacao-login")
        ?.value.trim();
      const password = popup?.querySelector("#aprovacao-senha")?.value;

      if (
        !login ||
        !/^\d+$/.test(login) ||
        !Number.isSafeInteger(Number(login)) ||
        !password
      ) {
        Swal.showValidationMessage(
          "Informe um ID de usuário válido e sua senha.",
        );
        return false;
      }

      return { login, password };
    },
  });
  await modalCredenciaisFechado;

  if (!credenciais.isConfirmed) {
    return false;
  }

  let aprovacaoRegistrada;
  try {
    if (!window.electronAPI?.aprovacoes) {
      throw new Error("A API de aprovações não está disponível.");
    }

    aprovacaoRegistrada = await window.electronAPI.aprovacoes.registrar({
      ...credenciais.value,
      equipamento,
      tipo: tipo.value,
      valvula: Number(valvula.value),
      status,
    });
  } catch (error) {
    await Swal.fire({
      icon: "error",
      iconColor: "#b91c1c",
      title: "Não foi possível registrar",
      text: error.message,
      confirmButtonText: "OK",
      confirmButtonColor: "#c2410c",
      background: "#ffffff",
      color: "#111923",
      backdrop: "rgba(11, 17, 24, 0.62)",
    });
    return false;
  }

  if (mostrarSucesso) {
    await Swal.fire({
      icon: status === "Aprovado" ? "success" : "warning",
      iconColor: corDecisao,
      title: status === "Aprovado" ? "Peça aprovada" : "Peça rejeitada",
      text:
        status === "Aprovado"
          ? "A aprovação foi registrada com sucesso."
          : "A rejeição foi registrada com sucesso.",
      confirmButtonText: "OK",
      confirmButtonColor: corDecisao,
      background: "#ffffff",
      color: "#111923",
      backdrop: "rgba(11, 17, 24, 0.62)",
    });
  }
  return aprovacaoRegistrada;
}
