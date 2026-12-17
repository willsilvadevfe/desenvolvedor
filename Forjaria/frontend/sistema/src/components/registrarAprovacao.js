import Swal from "./sweetAlert";

const TEMAS_ALERTA_PDF = {
  success: {
    cor: "#4ade80",
    borda: "rgba(74, 222, 128, 0.35)",
    brilho: "rgba(34, 197, 94, 0.18)",
    botaoInicio: "#4ade80",
    botaoFim: "#15803d",
    sombraBotao: "rgba(21, 128, 61, 0.3)",
    icone:
      '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="width: 3.5rem; height: 3.5rem;"><path d="m14 33 12 12 25-27" fill="none" stroke="#4ade80" stroke-linecap="round" stroke-linejoin="round" stroke-width="6" /></svg>',
  },
  warning: {
    cor: "#fbbf24",
    borda: "rgba(251, 191, 36, 0.4)",
    brilho: "rgba(245, 158, 11, 0.18)",
    botaoInicio: "#fbbf24",
    botaoFim: "#d97706",
    sombraBotao: "rgba(217, 119, 6, 0.3)",
    icone:
      '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="width: 3.5rem; height: 3.5rem;"><path d="M32 8 60 56H4L32 8Z" fill="none" stroke="#fbbf24" stroke-linecap="round" stroke-linejoin="round" stroke-width="5" /><path d="M32 23v15m0 7v.5" fill="none" stroke="#fbbf24" stroke-linecap="round" stroke-width="5" /></svg>',
  },
  error: {
    cor: "#fb7185",
    borda: "rgba(251, 113, 133, 0.4)",
    brilho: "rgba(225, 29, 72, 0.18)",
    botaoInicio: "#fb7185",
    botaoFim: "#be123c",
    sombraBotao: "rgba(190, 18, 60, 0.3)",
    icone:
      '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="width: 3.5rem; height: 3.5rem;"><circle cx="32" cy="32" r="23" fill="none" stroke="#fb7185" stroke-width="5" /><path d="m23 23 18 18m0-18L23 41" fill="none" stroke="#fb7185" stroke-linecap="round" stroke-width="5" /></svg>',
  },
};

export async function mostrarAlertaPdf({
  icon,
  title,
  text,
  confirmButtonColor,
}) {
  const tema = TEMAS_ALERTA_PDF[icon];

  await Swal.fire({
    icon,
    iconHtml: tema.icone,
    iconColor: tema.cor,
    title,
    text,
    confirmButtonText: "OK",
    confirmButtonColor,
    background: "#ffffff",
    color: "#111923",
    width: "min(92vw, 36rem)",
    backdrop: "rgba(11, 17, 24, 0.72)",
    didOpen: (popup) => {
      Object.assign(popup.style, {
        background: "linear-gradient(145deg, #1d2935 0%, #101820 100%)",
        border: `1px solid ${tema.borda}`,
        borderRadius: "24px",
        boxShadow: `0 24px 80px rgba(0, 0, 0, 0.5), 0 0 36px ${tema.brilho}`,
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
        lineHeight: "1.7",
        overflowWrap: "anywhere",
      });
      Object.assign(popup.querySelector(".swal2-confirm").style, {
        background: `linear-gradient(135deg, ${tema.botaoInicio} 0%, ${tema.botaoFim} 100%)`,
        border: "0",
        borderRadius: "999px",
        boxShadow: `0 8px 22px ${tema.sombraBotao}`,
        fontWeight: "750",
        padding: "0.8rem 1.7rem",
      });
      popup.parentElement.style.backdropFilter = "blur(7px)";
    },
  });
}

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
  const corDecisaoClara = status === "Aprovado" ? "#4ade80" : "#dc2626";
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
        ${
          status === "Rejeitado"
            ? `
              <label for="aprovacao-observacao" style="display:block;margin:0 0 6px;color:#1c2836;font-size:13px;font-weight:600">Observação <span style="color:#b91c1c">*</span></label>
              <textarea id="aprovacao-observacao" required rows="3" placeholder="Informe o motivo da rejeição" style="display:block;width:100%;margin:0 0 16px;padding:10px 12px;border:1px solid #b8c4d1;border-radius:8px;background:#fff;color:#111923;font:inherit;font-size:14px;box-sizing:border-box;resize:vertical;outline:none"></textarea>
            `
            : ""
        }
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
      const observacaoInput = popup?.querySelector("#aprovacao-observacao");

      if (popup) {
        Object.assign(popup.style, {
          background: "linear-gradient(145deg, #ffffff 0%, #f3f7fb 100%)",
          border: "1px solid rgba(148, 163, 184, 0.3)",
          borderRadius: "24px",
          boxShadow: "0 24px 80px rgba(11, 17, 24, 0.32)",
          padding: "1.75rem",
        });
        Object.assign(popup.querySelector(".swal2-title").style, {
          color: "#111923",
          fontSize: "1.55rem",
          fontWeight: "800",
          letterSpacing: "-0.03em",
        });
        Object.assign(popup.querySelector(".swal2-html-container").style, {
          color: "#425468",
          fontSize: "0.95rem",
          lineHeight: "1.6",
        });
        Object.assign(popup.querySelector(".swal2-confirm").style, {
          background: `linear-gradient(135deg, ${corDecisaoClara} 0%, ${corDecisao} 100%)`,
          border: "0",
          borderRadius: "999px",
          boxShadow: `0 8px 22px ${corDecisao}33`,
          fontWeight: "750",
          padding: "0.8rem 1.5rem",
        });
        Object.assign(popup.querySelector(".swal2-cancel").style, {
          background: "linear-gradient(135deg, #475569 0%, #334155 100%)",
          border: "0",
          borderRadius: "999px",
          boxShadow: "0 8px 22px rgba(51, 65, 85, 0.2)",
          fontWeight: "650",
          padding: "0.8rem 1.5rem",
        });
        popup.parentElement.style.backdropFilter = "blur(7px)";
      }

      [loginInput, senhaInput, observacaoInput].forEach((input) => {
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
      const observacao = popup
        ?.querySelector("#aprovacao-observacao")
        ?.value.trim();

      if (status === "Rejeitado" && !observacao) {
        Swal.showValidationMessage(
          "Informe a observação para registrar a rejeição.",
        );
        popup?.querySelector("#aprovacao-observacao")?.focus();
        return false;
      }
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

      return { login, password, observacao: observacao || null };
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
      observacao: credenciais.value.observacao,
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
    const sucessoRegistrado = status === "Aprovado";
    const corAlerta = sucessoRegistrado ? "#4ade80" : "#b91c1c";
    const bordaAlerta = sucessoRegistrado
      ? "rgba(74, 222, 128, 0.35)"
      : "rgba(185, 28, 28, 0.2)";
    const brilhoAlerta = sucessoRegistrado
      ? "rgba(34, 197, 94, 0.18)"
      : "rgba(185, 28, 28, 0.12)";

    await Swal.fire({
      icon: sucessoRegistrado ? "success" : "error",
      iconHtml: sucessoRegistrado
        ? '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="width: 3.5rem; height: 3.5rem;"><path d="m14 33 12 12 25-27" fill="none" stroke="#4ade80" stroke-linecap="round" stroke-linejoin="round" stroke-width="6" /></svg>'
        : `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="width: 3.5rem; height: 3.5rem;"><circle cx="32" cy="32" r="23" fill="none" stroke="${corAlerta}" stroke-width="5" /><path d="m23 23 18 18m0-18L23 41" fill="none" stroke="${corAlerta}" stroke-linecap="round" stroke-width="5" /></svg>`,
      iconColor: corAlerta,
      title: status === "Aprovado" ? "Peça aprovada" : "Peça rejeitada",
      text:
        status === "Aprovado"
          ? "A aprovação foi registrada com sucesso."
          : "A rejeição foi registrada com sucesso.",
      confirmButtonText: "OK",
      confirmButtonColor: corDecisao,
      background: "#ffffff",
      color: "#111923",
      backdrop: "rgba(11, 17, 24, 0.72)",
      timer: sucessoRegistrado ? undefined : 2500,
      timerProgressBar: !sucessoRegistrado,
      didOpen: (popup) => {
        Object.assign(popup.style, {
          background: sucessoRegistrado
            ? "linear-gradient(145deg, #1d2935 0%, #101820 100%)"
            : "linear-gradient(145deg, #ffffff 0%, #fff7f7 100%)",
          border: `1px solid ${bordaAlerta}`,
          borderRadius: sucessoRegistrado ? "24px" : "10px",
          boxShadow: sucessoRegistrado
            ? `0 24px 80px rgba(0, 0, 0, 0.5), 0 0 36px ${brilhoAlerta}`
            : `0 16px 42px rgba(11, 17, 24, 0.16), 0 0 24px ${brilhoAlerta}`,
          padding: "2rem",
        });
        popup.style.setProperty(
          "--swal2-background",
          sucessoRegistrado ? "#1d2935" : "#ffffff",
        );
        Object.assign(popup.querySelector(".swal2-title").style, {
          color: sucessoRegistrado ? "#f8fafc" : "#111923",
          fontSize: "1.65rem",
          fontWeight: "750",
          letterSpacing: "-0.03em",
        });
        Object.assign(popup.querySelector(".swal2-html-container").style, {
          color: sucessoRegistrado ? "#cbd5e1" : "#425468",
          fontSize: "1rem",
          lineHeight: "1.7",
        });
        Object.assign(popup.querySelector(".swal2-confirm").style, {
          background: `linear-gradient(135deg, ${corDecisaoClara} 0%, ${corDecisao} 100%)`,
          border: "0",
          borderRadius: sucessoRegistrado ? "999px" : "6px",
          boxShadow: sucessoRegistrado
            ? `0 8px 22px ${brilhoAlerta}`
            : `0 4px 12px ${brilhoAlerta}`,
          fontWeight: "750",
          padding: "0.8rem 1.7rem",
        });
        if (!sucessoRegistrado) {
          Object.assign(
            popup.querySelector(".swal2-timer-progress-bar").style,
            {
              background: "linear-gradient(90deg, #dc2626, #b91c1c)",
              height: "4px",
            },
          );
        }
        popup.parentElement.style.backdropFilter = "blur(7px)";
      },
    });
  }
  return aprovacaoRegistrada;
}
