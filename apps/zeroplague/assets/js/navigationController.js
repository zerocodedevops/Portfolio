/** Shared accessible controller for the ZeroPlague mobile navigation. */
const initializeMobileMenu = (doc, win) => {
  const toggleBtn = doc.getElementById("mobile-menu-toggle");
  const mobileMenu = doc.getElementById("mobile-menu");
  const closeBtn = doc.getElementById("mobile-menu-close");

  if (!toggleBtn || !mobileMenu) return;

  const setMenuState = (isOpen) => {
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.classList.toggle("hidden", !isOpen);
    doc.body.classList.toggle("overflow-hidden", isOpen);

    if (isOpen) {
      const firstLink = mobileMenu.querySelector("a, button");
      if (firstLink) firstLink.focus();
    }
  };

  toggleBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const isCurrentlyOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    setMenuState(!isCurrentlyOpen);
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      setMenuState(false);
      toggleBtn.focus();
    });
  }

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  doc.addEventListener("click", (event) => {
    const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    if (isOpen && !mobileMenu.contains(event.target) && !toggleBtn.contains(event.target)) {
      setMenuState(false);
    }
  });

  doc.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggleBtn.getAttribute("aria-expanded") === "true") {
      setMenuState(false);
      toggleBtn.focus();
    }
  });

  win.addEventListener("resize", () => {
    if (win.innerWidth >= 1280 && toggleBtn.getAttribute("aria-expanded") === "true") {
      setMenuState(false);
    }
  });
};

if (typeof window !== "undefined") window.ZeroPlagueNavigation = { initialize: initializeMobileMenu };
if (typeof module !== "undefined" && module.exports) module.exports = { initializeMobileMenu };
