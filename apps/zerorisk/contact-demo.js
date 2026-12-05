document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-advisory-form");
  const feedback = document.getElementById("form-feedback");
  if (!(form instanceof HTMLFormElement) || !(feedback instanceof HTMLElement)) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    feedback.hidden = false;
    feedback.classList.remove("hidden");
  });
});