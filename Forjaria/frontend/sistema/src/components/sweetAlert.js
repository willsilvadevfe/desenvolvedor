import SweetAlert from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import "./sweetAlert.css";

const Swal = SweetAlert.mixin({
  icon: "info",
  background: "#ffffff",
  color: "#111923",
  confirmButtonText: "OK",
  cancelButtonText: "Cancelar",
  buttonsStyling: false,
  customClass: {
    popup: "forjaria-swal-popup",
    title: "forjaria-swal-title",
    htmlContainer: "forjaria-swal-content",
    actions: "forjaria-swal-actions",
  },
});

export default Swal;
