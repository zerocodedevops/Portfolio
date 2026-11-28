const formValidation = (() => {
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_RE = /^[+\d\s()-]{9,20}$/;
  const CP_RE = /^\d{5}$/;

  return {
    validate(field) {
      const val = (field.value || "").trim();
      if (field.type === "checkbox" && field.required && !field.checked) {
        return "Debes aceptar esta casilla para continuar con la demostración.";
      }
      if (field.type === "checkbox") return "";
      if (field.required && !val) return "Este campo es obligatorio.";
      if (val && field.type === "email" && !EMAIL_RE.test(val)) {
        return "Introduce un correo electrónico válido (ej. nombre@dominio.com).";
      }
      if (val && field.type === "tel" && !PHONE_RE.test(val)) {
        return "Introduce un teléfono válido de al menos 9 dígitos.";
      }
      if (val && (field.id === "codigo_postal" || field.id === "postalCode") && !CP_RE.test(val)) {
        return "Introduce un código postal válido de 5 dígitos.";
      }
      return "";
    },
  };
})();

if (typeof window !== "undefined") window.ZeroPlagueFormValidation = formValidation;
if (typeof module !== "undefined" && module.exports) module.exports = { formValidation };
