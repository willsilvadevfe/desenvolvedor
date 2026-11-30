import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

export async function validarCamposIdentificacao(formulario) {
  const campos = [
    { nome: "Tipo", elemento: formulario.elements.namedItem("tipo") },
    { nome: "Válvula", elemento: formulario.elements.namedItem("valvula") },
  ];
  const invalidos = campos.filter(
    ({ elemento }) => !elemento || !elemento.checkValidity(),
  );

  if (invalidos.length === 0) {
    return true;
  }

  await Swal.fire({
    background: "#ffffff",
    color: "#111923",
    icon: "warning",
    title: "Atenção!",
    html: `<p>Preencha todos os <strong>campos obrigatórios.</strong></p> <p>Campos obrigatórios <strong>destacados</strong> no formulário.</p> `,
    confirmButtonText: "Tentar novamente",
    confirmButtonColor: "#ea580c",
    backdrop: "rgba(11, 17, 24, 0.6)",
  });
  invalidos[0].elemento?.focus();
  return false;
}
