/** Initializes the page motion after its local and optional third-party scripts load. */
document.addEventListener("DOMContentLoaded", () => {
  window.ZeroPlagueMotion?.initialize(document, window, {
    THREE: window.THREE,
    gsap: window.gsap,
    ScrollTrigger: window.ScrollTrigger,
    navigator: window.navigator,
  });
});
