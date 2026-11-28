import { afterEach, describe, expect, it, vi } from "vitest";
import { JSDOM } from "jsdom";
import motionModule from "./motionController.js";

const { initializeMotion } = motionModule;
const mounted = [];

function mount(markup = "", { reduced = false, finePointer = false } = {}) {
  const dom = new JSDOM(markup, { runScripts: "outside-only" });
  dom.window.matchMedia = vi.fn((query) => ({
    matches: query.includes("prefers-reduced-motion") ? reduced : finePointer,
  }));
  dom.window.requestAnimationFrame = vi.fn();
  mounted.push(dom);
  return dom;
}

afterEach(() => mounted.splice(0).forEach((dom) => dom.window.close()));

function makeThree({ failRenderer = false } = {}) {
  const refs = {};
  class Scene {
    position = {};
    add = vi.fn();
  }
  class PerspectiveCamera {
    position = {};
    updateProjectionMatrix = vi.fn();
    lookAt = vi.fn();
  }
  class WebGLRenderer {
    constructor(options) {
      if (failRenderer) throw new Error("WebGL unavailable");
      refs.rendererOptions = options;
      refs.renderer = this;
    }
    setPixelRatio = vi.fn();
    setSize = vi.fn();
    render = vi.fn();
  }
  class BufferGeometry {
    setAttribute = vi.fn((name, attribute) => { refs.attribute = attribute; });
  }
  class BufferAttribute {
    constructor(array, size) { this.array = array; this.size = size; }
  }
  class PointsMaterial {
    constructor(options) { refs.materialOptions = options; }
  }
  class Points {
    rotation = { x: 0, y: 0 };
    constructor(geometry, material) { refs.points = this; refs.geometry = geometry; refs.material = material; }
  }
  return {
    refs,
    THREE: { Scene, PerspectiveCamera, WebGLRenderer, BufferGeometry, BufferAttribute, PointsMaterial, Points },
  };
}

describe("ZeroPlague motion runtime", () => {
  it("keeps decorative motion off for reduced-motion users while retaining the service selector", () => {
    const dom = mount(`
      <canvas id="hero-particles"></canvas><section id="hero-section"><div id="hero-spotlight"></div><div data-parallax-depth=".04"></div></section>
      <button data-magnetic></button><div data-tilt-img></div>
      <button data-service-img="img-a.jpg" data-service-caption="Servicio A"></button>
      <img id="service-showcase-img" src="img-start.jpg"><p id="service-showcase-caption"></p>
    `, { reduced: true, finePointer: true });
    const { THREE } = makeThree();
    const gsap = { registerPlugin: vi.fn() };
    initializeMotion(dom.window.document, dom.window, { THREE, gsap, ScrollTrigger: {} });

    expect(dom.window.document.querySelector("#gsap-progress-bar")).toBeNull();
    expect(dom.window.requestAnimationFrame).not.toHaveBeenCalled();
    dom.window.document.querySelector("[data-service-img]").dispatchEvent(new dom.window.Event("focusin"));
    expect(dom.window.document.querySelector("#service-showcase-img").getAttribute("src")).toBe("img-a.jpg");
    expect(dom.window.document.querySelector("#service-showcase-caption").textContent).toBe("Servicio A");
  });

  it("skips WebGL when data saving is enabled and safely initializes without optional libraries", () => {
    const dom = mount('<canvas id="hero-particles"></canvas>');
    const { THREE } = makeThree();
    const nav = { connection: { saveData: true } };
    expect(() => initializeMotion(dom.window.document, dom.window, { THREE, navigator: nav })).not.toThrow();
    expect(dom.window.requestAnimationFrame).not.toHaveBeenCalled();
    expect(dom.window.document.querySelector("#gsap-progress-bar")).toBeNull();
  });

  it("uses the desktop particle budget and avoids WebGL for reduced motion or a missing canvas", () => {
    const desktop = mount('<canvas id="hero-particles"></canvas>');
    Object.defineProperty(desktop.window, "innerWidth", { configurable: true, value: 1280 });
    const desktopThree = makeThree();
    initializeMotion(desktop.window.document, desktop.window, { THREE: desktopThree.THREE });
    expect(desktopThree.refs.attribute.array).toHaveLength(1100 * 3);

    const reduced = mount('<canvas id="hero-particles"></canvas>', { reduced: true });
    const reducedThree = makeThree();
    initializeMotion(reduced.window.document, reduced.window, { THREE: reducedThree.THREE });
    expect(reduced.window.requestAnimationFrame).not.toHaveBeenCalled();

    const noCanvas = mount("<main></main>");
    const noCanvasThree = makeThree();
    initializeMotion(noCanvas.window.document, noCanvas.window, { THREE: noCanvasThree.THREE });
    expect(noCanvas.window.requestAnimationFrame).not.toHaveBeenCalled();
  });

  it("stops rendering if requestAnimationFrame is unavailable after WebGL setup", () => {
    const dom = mount('<canvas id="hero-particles"></canvas>');
    const { THREE } = makeThree();
    dom.window.requestAnimationFrame = undefined;
    expect(() => initializeMotion(dom.window.document, dom.window, { THREE })).not.toThrow();
  });

  it("builds the responsive WebGL particle scene, follows pointer/resize and renders frames", () => {
    const dom = mount('<canvas id="hero-particles"></canvas>');
    const canvas = dom.window.document.getElementById("hero-particles");
    let width = 640;
    let height = 360;
    Object.defineProperties(canvas, {
      offsetWidth: { configurable: true, get: () => width },
      offsetHeight: { configurable: true, get: () => height },
    });
    Object.defineProperty(dom.window, "devicePixelRatio", { configurable: true, value: 3 });
    Object.defineProperty(dom.window, "innerWidth", { configurable: true, value: 390 });
    const frames = [];
    dom.window.requestAnimationFrame = vi.fn((callback) => { frames.push(callback); return frames.length; });
    const { THREE, refs } = makeThree();
    initializeMotion(dom.window.document, dom.window, { THREE });

    expect(refs.rendererOptions.canvas).toBe(canvas);
    expect(refs.renderer.setPixelRatio).toHaveBeenCalledWith(2);
    expect(refs.attribute.array).toBeInstanceOf(Float32Array);
    expect(refs.attribute.array).toHaveLength(450 * 3);
    expect(frames).toHaveLength(1);

    dom.window.dispatchEvent(new dom.window.MouseEvent("mousemove", { clientX: 300, clientY: 200 }));
    width = 800;
    height = 400;
    dom.window.dispatchEvent(new dom.window.Event("resize"));
    expect(refs.renderer.setSize).toHaveBeenLastCalledWith(800, 400);
    frames.shift()();
    expect(refs.renderer.render).toHaveBeenCalledOnce();
    expect(frames).toHaveLength(1);
  });

  it("leaves the hero static if WebGL renderer construction fails", () => {
    const dom = mount('<canvas id="hero-particles"></canvas>');
    const { THREE } = makeThree({ failRenderer: true });
    dom.window.requestAnimationFrame = vi.fn();
    expect(() => initializeMotion(dom.window.document, dom.window, { THREE })).not.toThrow();
    expect(dom.window.requestAnimationFrame).not.toHaveBeenCalled();
  });

  it("applies fine-pointer spotlight, parallax, magnetic and tilt transforms and resets on leave", () => {
    const dom = mount(`
      <section id="hero-section"><div id="hero-spotlight"></div><div data-parallax-depth=".04"></div></section>
      <button data-magnetic></button><div data-tilt-img></div>
    `, { finePointer: true });
    const rect = { left: 0, top: 0, width: 100, height: 100 };
    dom.window.document.querySelector("#hero-section").getBoundingClientRect = () => rect;
    const magnetic = dom.window.document.querySelector("[data-magnetic]");
    const tilt = dom.window.document.querySelector("[data-tilt-img]");
    magnetic.getBoundingClientRect = () => rect;
    tilt.getBoundingClientRect = () => rect;
    initializeMotion(dom.window.document, dom.window);

    dom.window.document.querySelector("#hero-section").dispatchEvent(new dom.window.MouseEvent("mousemove", { clientX: 75, clientY: 25 }));
    expect(dom.window.document.querySelector("#hero-spotlight").style.background).toContain("radial-gradient");
    expect(dom.window.document.querySelector("[data-parallax-depth]").style.transform).toContain("translate3d");

    magnetic.dispatchEvent(new dom.window.MouseEvent("mousemove", { clientX: 75, clientY: 25 }));
    expect(magnetic.style.transform).toContain("translate3d");
    magnetic.dispatchEvent(new dom.window.Event("mouseleave"));
    expect(magnetic.style.transform).toBe("translate3d(0, 0, 0)");

    tilt.dispatchEvent(new dom.window.MouseEvent("mousemove", { clientX: 75, clientY: 25 }));
    expect(tilt.style.transform).toContain("perspective(900px)");
    tilt.dispatchEvent(new dom.window.Event("mouseleave"));
    expect(tilt.style.transform).toContain("rotateX(0deg) rotateY(0deg)");
  });

  it("supports a fine pointer when hero markup has no spotlight or parallax layers", () => {
    const dom = mount('<section id="hero-section"></section>', { finePointer: true });
    const hero = dom.window.document.getElementById("hero-section");
    hero.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 });
    initializeMotion(dom.window.document, dom.window);
    expect(() => hero.dispatchEvent(new dom.window.MouseEvent("mousemove", { clientX: 25, clientY: 25 }))).not.toThrow();
  });

  it("supports absent optional spotlight and parallax depth with a fine pointer", () => {
    const dom = mount('<section id="hero-section"><div data-parallax-depth=""></div></section>', { finePointer: true });
    const hero = dom.window.document.getElementById("hero-section");
    hero.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 });
    const layer = dom.window.document.querySelector("[data-parallax-depth]");
    initializeMotion(dom.window.document, dom.window);
    hero.dispatchEvent(new dom.window.MouseEvent("mousemove", { clientX: 75, clientY: 75 }));
    expect(layer.style.transform).toContain("translate3d");
    expect(dom.window.document.getElementById("hero-spotlight")).toBeNull();
  });

  it("does not bind fine-pointer effects for touch or reduced-motion preferences", () => {
    const touch = mount('<section id="hero-section"><div id="hero-spotlight"></div><button data-magnetic></button></section>');
    initializeMotion(touch.window.document, touch.window);
    const touchButton = touch.window.document.querySelector("[data-magnetic]");
    touchButton.dispatchEvent(new touch.window.MouseEvent("mousemove", { clientX: 80, clientY: 80 }));
    expect(touchButton.style.transform).toBe("");

    const reduced = mount('<section id="hero-section"><div id="hero-spotlight"></div><button data-magnetic></button></section>', { reduced: true, finePointer: true });
    initializeMotion(reduced.window.document, reduced.window);
    const button = reduced.window.document.querySelector("[data-magnetic]");
    button.dispatchEvent(new reduced.window.MouseEvent("mousemove", { clientX: 80, clientY: 80 }));
    expect(button.style.transform).toBe("");
  });

  it("initializes GSAP scroll effects when available and guards missing optional content", () => {
    const dom = mount(`
      <div data-hero-stagger></div><div data-mask-reveal></div><img data-cinematic-zoom><div data-reveal></div>
      <div id="methodology-progress-line"></div><section id="pilares"></section>
    `);
    const gsap = {
      registerPlugin: vi.fn(),
      to: vi.fn(),
      from: vi.fn(),
      fromTo: vi.fn(),
      utils: { toArray: (selector) => [...dom.window.document.querySelectorAll(selector)] },
    };
    const plugin = {};
    initializeMotion(dom.window.document, dom.window, { gsap, ScrollTrigger: plugin });

    expect(gsap.registerPlugin).toHaveBeenCalledWith(plugin);
    expect(dom.window.document.getElementById("gsap-progress-bar")).not.toBeNull();
    expect(gsap.to).toHaveBeenCalledOnce();
    expect(gsap.from).toHaveBeenCalledTimes(2);
    expect(gsap.fromTo).toHaveBeenCalledTimes(3);
    expect(gsap.fromTo.mock.calls.at(-1)[2].scrollTrigger.trigger).toBe(dom.window.document.getElementById("pilares"));

    const missingCaption = mount('<button data-service-img="img-b.jpg"></button><img id="service-showcase-img" src="img-a.jpg">');
    initializeMotion(missingCaption.window.document, missingCaption.window);
    missingCaption.window.document.querySelector("[data-service-img]").dispatchEvent(new missingCaption.window.Event("focusin"));
    expect(missingCaption.window.document.getElementById("service-showcase-img").getAttribute("src")).toBe("img-b.jpg");

    const unchangedSource = mount('<button data-service-img="same.jpg"></button><img id="service-showcase-img" src="same.jpg">');
    initializeMotion(unchangedSource.window.document, unchangedSource.window);
    const trigger = unchangedSource.window.document.querySelector("[data-service-img]");
    trigger.dispatchEvent(new unchangedSource.window.Event("focusin"));
    expect(trigger.classList.contains("border-bio-emerald")).toBe(true);

    const missing = mount("<main></main>");
    const missingGsap = { registerPlugin: vi.fn(), to: vi.fn(), from: vi.fn(), fromTo: vi.fn(), utils: { toArray: () => [] } };
    expect(() => initializeMotion(missing.window.document, missing.window, { gsap: missingGsap })).not.toThrow();
    expect(missingGsap.registerPlugin).not.toHaveBeenCalled();

    const missingGsapAndPlugin = mount("<main></main>");
    expect(() => initializeMotion(missingGsapAndPlugin.window.document, missingGsapAndPlugin.window, { gsap })).not.toThrow();
    expect(missingGsapAndPlugin.window.document.getElementById("gsap-progress-bar")).toBeNull();

    const reduced = mount("<main></main>", { reduced: true });
    const reducedGsap = { ...gsap, registerPlugin: vi.fn() };
    expect(() => initializeMotion(reduced.window.document, reduced.window, { gsap: reducedGsap, ScrollTrigger: plugin })).not.toThrow();
    expect(reducedGsap.registerPlugin).not.toHaveBeenCalled();
  });

  it("initializes motion only once per page", () => {
    const dom = mount("<main></main>");
    const gsap = { registerPlugin: vi.fn(), to: vi.fn(), from: vi.fn(), fromTo: vi.fn(), utils: { toArray: () => [] } };
    initializeMotion(dom.window.document, dom.window, { gsap, ScrollTrigger: {} });
    initializeMotion(dom.window.document, dom.window, { gsap, ScrollTrigger: {} });
    expect(gsap.registerPlugin).toHaveBeenCalledOnce();
    expect(dom.window.matchMedia).toHaveBeenCalledTimes(2);
  });
});
