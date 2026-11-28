import { afterEach, describe, expect, it, vi } from "vitest";
import { JSDOM } from "jsdom";
import segmentModule from "./segmentController.js";

const { initializeSegmentSelector } = segmentModule;
const mounted = [];

function mount(markup = `
  <button id="tab-btn-particulares"></button><button id="tab-btn-empresas"></button>
  <section id="segment-panel-particulares"></section><section id="segment-panel-empresas"></section>
  <a href="#segment-particulares" data-segment="particulares">Particulares</a>
  <button data-segment="empresas">Empresas</button><button data-segment="invalido">Inválido</button>
`) {
  const dom = new JSDOM(markup);
  mounted.push(dom);
  const showSegment = initializeSegmentSelector(dom.window.document);
  return { dom, showSegment };
}

afterEach(() => mounted.splice(0).forEach((dom) => dom.window.close()));

describe("ZeroPlague segment selector", () => {
  it("leaves incomplete pages untouched", () => {
    const dom = new JSDOM("<main>Sin selector</main>");
    mounted.push(dom);
    expect(initializeSegmentSelector(dom.window.document)).toBeUndefined();
  });

  it("starts on particulars and synchronizes panel, classes and pressed state", () => {
    const { dom } = mount();
    const { document } = dom.window;
    expect(document.getElementById("segment-panel-particulares").classList.contains("hidden")).toBe(false);
    expect(document.getElementById("segment-panel-empresas").classList.contains("hidden")).toBe(true);
    expect(document.getElementById("tab-btn-particulares").getAttribute("aria-pressed")).toBe("true");
    expect(document.getElementById("tab-btn-empresas").getAttribute("aria-pressed")).toBe("false");
    expect(document.getElementById("tab-btn-particulares").className).toContain("bg-obsidian");
    expect(document.getElementById("tab-btn-empresas").className).toContain("text-ink-dark-muted");
  });

  it("switches to companies from its control and back from a linked navigation item", () => {
    const { dom } = mount();
    const { document, MouseEvent } = dom.window;
    document.querySelector('[data-segment="empresas"]').dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(document.getElementById("segment-panel-empresas").classList.contains("hidden")).toBe(false);
    expect(document.getElementById("tab-btn-empresas").getAttribute("aria-pressed")).toBe("true");

    document.querySelector('a[data-segment="particulares"]').dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(document.getElementById("segment-panel-particulares").classList.contains("hidden")).toBe(false);
    expect(document.getElementById("tab-btn-particulares").getAttribute("aria-pressed")).toBe("true");
  });

  it("rejects unknown segment names without changing the current state", () => {
    const { dom, showSegment } = mount();
    expect(showSegment("desconocido")).toBe(false);
    dom.window.document.querySelector('[data-segment="invalido"]').click();
    expect(dom.window.document.getElementById("segment-panel-particulares").classList.contains("hidden")).toBe(false);
    expect(dom.window.document.getElementById("segment-panel-empresas").classList.contains("hidden")).toBe(true);
  });

  it("publishes the controller for classic browser-script consumers", async () => {
    const browserWindow = {};
    vi.stubGlobal("window", browserWindow);
    try {
      await import("./segmentController.js?browser-global");
      expect(browserWindow.ZeroPlagueSegments.initialize).toBeTypeOf("function");
    } finally {
      vi.unstubAllGlobals();
    }
  });

});
