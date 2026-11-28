import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";

const source = (name) => readFileSync(path.resolve("assets/js", name), "utf8");

function executeBootstrap(name, controllers = {}) {
  const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    runScripts: "outside-only",
    url: "https://zeroplague.test/",
  });
  Object.assign(dom.window, controllers);
  dom.window.eval(source(name));
  dom.window.document.dispatchEvent(new dom.window.Event("DOMContentLoaded"));
  return dom;
}

describe("ZeroPlague browser bootstraps", () => {
  it("hands document and window to the navigation controller", () => {
    const initialize = vi.fn();
    const dom = executeBootstrap("main.js", { ZeroPlagueNavigation: { initialize } });
    expect(initialize).toHaveBeenCalledWith(dom.window.document, dom.window);
    dom.window.close();
  });

  it("passes the shared validation module into the forms controller", () => {
    const initialize = vi.fn();
    const validation = { validate: vi.fn() };
    const dom = executeBootstrap("forms.js", {
      ZeroPlagueForms: { initialize },
      ZeroPlagueFormValidation: validation,
    });
    expect(initialize).toHaveBeenCalledWith(dom.window.document, validation);
    dom.window.close();
  });

  it("passes detected optional runtimes and navigator to the motion controller", () => {
    const initialize = vi.fn();
    const dependencies = { THREE: {}, gsap: {}, ScrollTrigger: {} };
    const dom = executeBootstrap("motion.js", {
      ZeroPlagueMotion: { initialize },
      ...dependencies,
    });
    expect(initialize).toHaveBeenCalledWith(dom.window.document, dom.window, {
      ...dependencies,
      navigator: dom.window.navigator,
    });
    dom.window.close();
  });

  it("does not throw when an optional controller is unavailable", () => {
    expect(() => {
      const dom = executeBootstrap("forms.js");
      dom.window.close();
    }).not.toThrow();
  });
});
