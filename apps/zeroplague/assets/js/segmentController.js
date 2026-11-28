const initializeSegmentSelector = (doc) => {
  const panelBySegment = {
    particulares: doc.getElementById("segment-panel-particulares"),
    empresas: doc.getElementById("segment-panel-empresas"),
  };
  const buttonBySegment = {
    particulares: doc.getElementById("tab-btn-particulares"),
    empresas: doc.getElementById("tab-btn-empresas"),
  };

  if (Object.values(panelBySegment).some((panel) => !panel) || Object.values(buttonBySegment).some((button) => !button)) return;

  const activeClass = "px-4 py-2 rounded-md font-label-md text-sm bg-obsidian text-ink-light transition-colors";
  const inactiveClass = "px-4 py-2 rounded-md font-label-md text-sm text-ink-dark-muted hover:text-ink-dark transition-colors";

  const showSegment = (segment) => {
    if (!Object.hasOwn(panelBySegment, segment)) return false;
    for (const [key, panel] of Object.entries(panelBySegment)) {
      const isActive = key === segment;
      panel.classList.toggle("hidden", !isActive);
      buttonBySegment[key].className = isActive ? activeClass : inactiveClass;
      buttonBySegment[key].setAttribute("aria-pressed", String(isActive));
    }
    return true;
  };

  doc.querySelectorAll("[data-segment]").forEach((control) => {
    control.addEventListener("click", () => showSegment(control.dataset.segment));
  });
  showSegment("particulares");
  return showSegment;
};

if (typeof window !== "undefined") window.ZeroPlagueSegments = { initialize: initializeSegmentSelector };
if (typeof module !== "undefined" && module.exports) module.exports = { initializeSegmentSelector };
