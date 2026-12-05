/** Shared implementation for the ZeroPlague demo form controller. */
const initializeForms = (doc, validation) => {
  const forms = doc.querySelectorAll("form");
  if (!forms.length) return;

  const getErrorId = (field, idx) => `${field.id || field.name || "field-" + idx}-error`;

  const clearFieldError = (field, idx) => {
    field.removeAttribute("aria-invalid");
    field.classList.remove("border-error", "ring-1", "ring-error");
    const errEl = doc.getElementById(getErrorId(field, idx));
    if (errEl) errEl.remove();
  };

  const showFieldError = (field, idx, message) => {
    clearFieldError(field, idx);
    field.setAttribute("aria-invalid", "true");
    field.classList.add("border-error", "ring-1", "ring-error");

    const errId = getErrorId(field, idx);
    field.setAttribute("aria-describedby", errId);

    const errEl = doc.createElement("p");
    errEl.id = errId;
    errEl.setAttribute("role", "alert");
    errEl.className = "mt-1.5 text-body-sm text-error font-medium flex items-center gap-1";
    const errorIcon = doc.createElement("span");
    errorIcon.className = "material-symbols-outlined text-[16px]";
    errorIcon.setAttribute("aria-hidden", "true");
    errorIcon.textContent = "error";
    const errorText = doc.createElement("span");
    errorText.textContent = message;
    errEl.append(errorIcon, errorText);

    const anchor = field.type === "checkbox" && field.closest("div") ? field.closest("div") : field;
    anchor.insertAdjacentElement("afterend", errEl);
  };

  const showDemoConfirmation = (form) => {
    const existingBanner =
      form.querySelector("#calc-result, #final-confirm, #form-success-banner, [data-demo-confirm]") ||
      doc.querySelector(
        form.id === "calc-form"
          ? "#calc-result"
          : form.id === "diagnostic-form"
            ? "#form-success-banner"
            : form.id === "final-lead-form"
              ? "#final-confirm"
              : null,
      );

    const demoNotice =
      "Simulación completada: esta es una demostración comercial de Zero Plague; no se han enviado ni almacenado datos reales.";

    if (existingBanner) {
      existingBanner.classList.remove("hidden");
      let note = existingBanner.querySelector("[data-demo-note]");
      if (!note) {
        note = doc.createElement("p");
        note.setAttribute("data-demo-note", "true");
        note.className = "mt-2 text-body-sm font-semibold text-secondary";
        existingBanner.appendChild(note);
      }
      note.textContent = demoNotice;
      existingBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }

    const banner = doc.createElement("div");
    banner.setAttribute("data-demo-confirm", "true");
    banner.setAttribute("role", "status");
    banner.className =
      "col-span-full mt-4 p-4 rounded-xl bg-secondary-container/40 border border-secondary text-on-secondary-fixed flex items-start gap-3";
    const successIcon = doc.createElement("span");
    successIcon.className = "material-symbols-outlined text-secondary text-[22px] shrink-0";
    successIcon.setAttribute("aria-hidden", "true");
    successIcon.textContent = "check_circle";
    const copy = doc.createElement("div");
    const title = doc.createElement("p");
    title.className = "font-label-md font-bold";
    title.textContent = "Solicitud de demostración validada";
    const notice = doc.createElement("p");
    notice.className = "text-body-sm mt-0.5";
    notice.textContent = demoNotice;
    copy.append(title, notice);
    banner.append(successIcon, copy);
    form.appendChild(banner);
    banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  forms.forEach((form) => {
    form.setAttribute("novalidate", "novalidate");
    let isSubmitting = false;

    const fields = Array.from(form.querySelectorAll("input:not([type='radio']), select, textarea"));

    fields.forEach((field, idx) => {
      const evt = field.tagName === "SELECT" || field.type === "checkbox" ? "change" : "input";
      field.addEventListener(evt, () => clearFieldError(field, idx));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      let firstInvalid = null;
      fields.forEach((field, idx) => {
        const errorMsg = validation.validate(field);
        if (errorMsg) {
          showFieldError(field, idx, errorMsg);
          if (!firstInvalid) firstInvalid = field;
        } else {
          clearFieldError(field, idx);
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const submitBtn = form.querySelector("button[type='submit']");
      const originalChildren = submitBtn
        ? Array.from(submitBtn.childNodes, (node) => node.cloneNode(true))
        : [];
      isSubmitting = true;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add("opacity-75", "cursor-not-allowed");
        const progressIcon = doc.createElement("span");
        progressIcon.className = "material-symbols-outlined text-[18px] animate-spin";
        progressIcon.setAttribute("aria-hidden", "true");
        progressIcon.textContent = "progress_activity";
        const progressText = doc.createElement("span");
        progressText.textContent = "Procesando demostración...";
        submitBtn.replaceChildren(progressIcon, progressText);
      }

      doc.defaultView.setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove("opacity-75", "cursor-not-allowed");
          submitBtn.replaceChildren(...originalChildren);
        }
        isSubmitting = false;
        showDemoConfirmation(form);
        form.reset();
      }, 550);
    });
  });
};

if (typeof window !== "undefined") window.ZeroPlagueForms = { initialize: initializeForms };
if (typeof module !== "undefined" && module.exports) module.exports = { initializeForms };
