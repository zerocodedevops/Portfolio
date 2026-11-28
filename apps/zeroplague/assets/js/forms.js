/** Bootstraps the reusable controller after the static page has loaded. */
document.addEventListener("DOMContentLoaded", () => {
  window.ZeroPlagueForms?.initialize(document, window.ZeroPlagueFormValidation);
});
