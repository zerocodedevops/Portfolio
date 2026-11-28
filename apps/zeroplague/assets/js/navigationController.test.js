import { afterEach, describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import navigationModule from "./navigationController.js";

const { initializeMobileMenu } = navigationModule;
const mounted = [];

function mount({ withClose = true } = {}) {
  const closeButton = withClose ? '<button id="mobile-menu-close">Cerrar</button>' : "";
  const dom = new JSDOM(`
    <button id="mobile-menu-toggle" aria-expanded="false">Abrir menú</button>
    <nav id="mobile-menu" class="hidden">${closeButton}<a href="#contacto">Contacto</a></nav>
    <button id="outside">Exterior</button>
  `, { runScripts: "outside-only" });
  mounted.push(dom);
  initializeMobileMenu(dom.window.document, dom.window);
  return dom;
}

const click = (element, win) => element.dispatchEvent(new win.MouseEvent("click", { bubbles: true }));

afterEach(() => {
  mounted.splice(0).forEach((dom) => dom.window.close());
});

describe("ZeroPlague mobile navigation", () => {
  it("does nothing when required menu controls are missing", () => {
    const dom = new JSDOM("<main>Sin navegación móvil</main>");
    mounted.push(dom);
    expect(() => initializeMobileMenu(dom.window.document, dom.window)).not.toThrow();
  });

  it("toggles visibility and scroll lock, focusing the first control without bubbling", () => {
    const dom = mount();
    const { document } = dom.window;
    const toggle = document.getElementById("mobile-menu-toggle");
    const menu = document.getElementById("mobile-menu");
    const close = document.getElementById("mobile-menu-close");

    click(toggle, dom.window);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(menu.classList.contains("hidden")).toBe(false);
    expect(document.body.classList.contains("overflow-hidden")).toBe(true);
    expect(document.activeElement).toBe(close);

    click(toggle, dom.window);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(menu.classList.contains("hidden")).toBe(true);
    expect(document.body.classList.contains("overflow-hidden")).toBe(false);
  });

  it("closes with the close button and restores focus to the toggle", () => {
    const dom = mount();
    const { document } = dom.window;
    const toggle = document.getElementById("mobile-menu-toggle");
    click(toggle, dom.window);
    click(document.getElementById("mobile-menu-close"), dom.window);

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
    expect(document.body.classList.contains("overflow-hidden")).toBe(false);
  });

  it("opens a menu whose first link is absent without attempting an invalid focus", () => {
    const dom = new JSDOM('<button id="mobile-menu-toggle" aria-expanded="false">Abrir</button><nav id="mobile-menu" class="hidden"><div>Contenido</div></nav><button id="mobile-menu-close">Cerrar</button>');
    mounted.push(dom);
    initializeMobileMenu(dom.window.document, dom.window);
    click(dom.window.document.getElementById("mobile-menu-toggle"), dom.window);
    expect(dom.window.document.getElementById("mobile-menu-toggle").getAttribute("aria-expanded")).toBe("true");
  });

  it("can initialize a menu without a close button", () => {
    const dom = new JSDOM('<button id="mobile-menu-toggle" aria-expanded="false">Abrir</button><nav id="mobile-menu" class="hidden"><a href="#x">Ir</a></nav>');
    mounted.push(dom);
    initializeMobileMenu(dom.window.document, dom.window);
    click(dom.window.document.getElementById("mobile-menu-toggle"), dom.window);
    expect(dom.window.document.getElementById("mobile-menu").classList.contains("hidden")).toBe(false);
  });

  it("closes after choosing a menu link and when clicking outside an open menu", () => {
    const byLink = mount();
    const linkToggle = byLink.window.document.getElementById("mobile-menu-toggle");
    click(linkToggle, byLink.window);
    click(byLink.window.document.querySelector("#mobile-menu a"), byLink.window);
    expect(linkToggle.getAttribute("aria-expanded")).toBe("false");

    const outside = mount();
    const outsideToggle = outside.window.document.getElementById("mobile-menu-toggle");
    click(outsideToggle, outside.window);
    click(outside.window.document.getElementById("outside"), outside.window);
    expect(outsideToggle.getAttribute("aria-expanded")).toBe("false");

    click(outside.window.document.getElementById("outside"), outside.window);
    expect(outsideToggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes on Escape, restores focus and ignores Escape while already closed", () => {
    const dom = mount();
    const { document, KeyboardEvent } = dom.window;
    const toggle = document.getElementById("mobile-menu-toggle");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    click(toggle, dom.window);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
  });

  it("closes on desktop resize at 1280 pixels but stays open below the breakpoint", () => {
    const dom = mount();
    const { document } = dom.window;
    const toggle = document.getElementById("mobile-menu-toggle");
    click(toggle, dom.window);

    Object.defineProperty(dom.window, "innerWidth", { configurable: true, value: 1279 });
    dom.window.dispatchEvent(new dom.window.Event("resize"));
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    Object.defineProperty(dom.window, "innerWidth", { configurable: true, value: 1280 });
    dom.window.dispatchEvent(new dom.window.Event("resize"));
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("supports menus without a dedicated close button", () => {
    const dom = mount({ withClose: false });
    const { document } = dom.window;
    const toggle = document.getElementById("mobile-menu-toggle");
    click(toggle, dom.window);
    click(document.querySelector("#mobile-menu a"), dom.window);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("opens an empty menu without trying to focus a missing first control", () => {
    const dom = new JSDOM('<button id="mobile-menu-toggle" aria-expanded="false">Abrir</button><nav id="mobile-menu" class="hidden"></nav>');
    mounted.push(dom);
    initializeMobileMenu(dom.window.document, dom.window);
    click(dom.window.document.getElementById("mobile-menu-toggle"), dom.window);

    expect(dom.window.document.getElementById("mobile-menu-toggle").getAttribute("aria-expanded")).toBe("true");
    expect(dom.window.document.getElementById("mobile-menu").classList.contains("hidden")).toBe(false);
  });
});
