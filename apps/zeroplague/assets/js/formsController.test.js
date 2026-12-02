import { afterEach, describe, expect, it, vi } from "vitest";
import { JSDOM } from "jsdom";
import { formValidation } from "./formValidation.js";
import controllerModule from "./formsController.js";
import { readFileSync } from "node:fs";
import path from "node:path";

const { initializeForms } = controllerModule;
const pageSource = (name) => readFileSync(path.resolve(process.cwd().includes(`${path.sep}apps${path.sep}zeroplague`) ? "." : "apps/zeroplague", name), "utf8");

function mountPageForm(file, formId) {
  const source = pageSource(file);
  const formTag = new RegExp(`<form\\b[^>]*id=["']${formId}["'][^>]*>`, "i").exec(source);
  const start = formTag?.index ?? -1;
  const end = source.indexOf("</form>", start) + "</form>".length;
  if (start < 0 || end < "</form>".length) throw new Error(`Missing ${formId} in ${file}`);
  return mount(source.slice(start, end));
}

function mount(markup) {
  const dom = new JSDOM(markup, { runScripts: "outside-only", url: "https://demo.test/" });
  const { window } = dom;
  window.ZeroPlagueFormValidation = formValidation;
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
  const timers = [];
  window.setTimeout = vi.fn((callback, delay) => {
    timers.push({ callback, delay });
    return timers.length;
  });
  initializeForms(window.document, formValidation);
  return { dom, window, document: window.document, timers };
}

afterEach(() => vi.restoreAllMocks());

describe("ZeroPlague forms controller", () => {
  it("GIVEN the required lead form is incomplete WHEN submitted THEN blocks acceptance and identifies invalid fields", () => {
    const page = mountPageForm("index.html", "final-lead-form");
    const form = page.document.querySelector("#final-lead-form");
    form.dispatchEvent(new page.window.Event("submit", { bubbles: true, cancelable: true }));
    expect(form.querySelectorAll('[role="alert"]').length).toBeGreaterThan(0);
    expect(page.timers).toHaveLength(0);
    expect(page.window.localStorage.length).toBe(0);
    page.dom.window.close();
  });
  it.each([
    ["index.html", "calc-form", ["codigo_postal", "telefono_diag"]],
    ["index.html", "final-lead-form", ["lead_nombre", "lead_telefono", "lead_email", "rgpd"]],
    ["contacto.html", "contactDiagnosticForm", ["fullName", "phone", "email", "postalCode", "legalConsent"]],
    ["servicios.html", "diagnostic-form", ["diag-name", "diag-phone", "diag-location"]],
    ["empresas-y-comunidades.html", "auditForm", ["responsableInput", "contactoInput"]],
  ])("validates the real %s / %s form and renders its demo confirmation", (file, formId, requiredIds) => {
    const page = mountPageForm(file, formId);
    const form = page.document.querySelector(`#${formId}`);
    const submit = () => form.dispatchEvent(new page.window.Event("submit", { bubbles: true, cancelable: true }));

    submit();
    expect(form.querySelectorAll('[role="alert"]').length).toBeGreaterThan(0);
    for (const id of requiredIds) {
      const field = page.document.getElementById(id);
      expect(field, `expected actual field #${id} in ${formId}`).not.toBeNull();
      if (field.type === "checkbox") field.checked = true;
      else if (field.tagName === "SELECT") field.selectedIndex = Math.min(1, field.options.length - 1);
      else field.value = field.type === "email" ? "qa@example.invalid" : field.type === "tel" ? "+34 600 000 000" : id.includes("postal") || id.includes("codigo") ? "28001" : "Prueba QA";
    }
    submit();
    expect(page.timers).toHaveLength(1);
    page.timers[0].callback();
    const result = form.querySelector("#calc-result, #final-confirm, #form-success-banner, [data-demo-confirm]")
      || page.document.querySelector(formId === "calc-form" ? "#calc-result" : formId === "final-lead-form" ? "#final-confirm" : null);
    expect(result?.classList.contains("hidden")).toBe(false);
    expect(result?.textContent).toContain("Simulación completada");
    expect(page.window.localStorage.length).toBe(0);
    page.dom.window.close();
  });

  it("marks forms as custom-validated and leaves pages without forms untouched", () => {
    const empty = mount("<main><p>Sin formularios</p></main>");
    expect(empty.document.querySelector("form")).toBeNull();
    empty.dom.window.close();

    const page = mount('<form><input name="name"></form>');
    expect(page.document.querySelector("form").getAttribute("novalidate")).toBe("novalidate");
    page.dom.window.close();
  });

  it("announces every invalid field accessibly, focuses the first, and clears errors on input", () => {
    const page = mount('<form><input id="name" required><input id="email" type="email" value="bad"></form>');
    const fields = page.document.querySelectorAll("input");
    const focus = vi.spyOn(fields[0], "focus");
    const submit = new page.window.Event("submit", { bubbles: true, cancelable: true });
    page.document.querySelector("form").dispatchEvent(submit);

    expect(submit.defaultPrevented).toBe(true);
    expect(focus).toHaveBeenCalledOnce();
    expect(fields[0].getAttribute("aria-invalid")).toBe("true");
    expect(fields[0].getAttribute("aria-describedby")).toBe("name-error");
    expect(fields[1].getAttribute("aria-invalid")).toBe("true");
    expect(page.document.querySelectorAll('[role="alert"]')).toHaveLength(2);

    fields[0].value = "Ana";
    fields[0].dispatchEvent(new page.window.Event("input", { bubbles: true }));
    expect(fields[0].hasAttribute("aria-invalid")).toBe(false);
    expect(page.document.getElementById("name-error")).toBeNull();
    expect(fields[1].hasAttribute("aria-invalid")).toBe(true);
    expect(page.timers).toHaveLength(0);
    page.dom.window.close();
  });

  it("uses change events for selects and checkboxes and clears their matching error", () => {
    const page = mount('<form><select id="kind" required><option value=""></option></select><div><input id="consent" type="checkbox" required></div></form>');
    const form = page.document.querySelector("form");
    form.dispatchEvent(new page.window.Event("submit", { bubbles: true, cancelable: true }));
    const [select, checkbox] = page.document.querySelectorAll("select, input");
    expect(page.document.querySelectorAll('[role="alert"]')).toHaveLength(2);

    select.value = "other";
    select.dispatchEvent(new page.window.Event("change", { bubbles: true }));
    checkbox.checked = true;
    checkbox.dispatchEvent(new page.window.Event("change", { bubbles: true }));
    expect(page.document.querySelectorAll('[role="alert"]')).toHaveLength(0);
    expect(select.hasAttribute("aria-invalid")).toBe(false);
    expect(checkbox.hasAttribute("aria-invalid")).toBe(false);
    page.dom.window.close();
  });

  it("supports a required checkbox without a wrapping container", () => {
    const page = mount('<form><input id="consent" type="checkbox" required></form>');
    const form = page.document.querySelector("form");
    const checkbox = form.querySelector("input");
    form.dispatchEvent(new page.window.Event("submit", { bubbles: true, cancelable: true }));

    expect(checkbox.getAttribute("aria-describedby")).toBe("consent-error");
    expect(page.document.getElementById("consent-error").getAttribute("role")).toBe("alert");
    page.dom.window.close();
  });

  it("prevents duplicate submits, restores the submit button, confirms locally, and resets fields", () => {
    const page = mount('<form id="lead"><input id="name" required><button type="submit">Enviar</button></form>');
    const form = page.document.querySelector("form");
    form.querySelector("input").value = "Ana";
    const button = form.querySelector("button");
    const submit = () => form.dispatchEvent(new page.window.Event("submit", { bubbles: true, cancelable: true }));

    submit();
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain("Procesando demostración");
    expect(page.timers[0].delay).toBe(550);
    submit();
    expect(page.timers).toHaveLength(1);

    page.timers[0].callback();
    expect(button.disabled).toBe(false);
    expect(button.textContent).toBe("Enviar");
    expect(form.querySelector('[role="status"]')?.textContent).toContain("no se han enviado ni almacenado datos reales");
    expect(form.querySelector("input").value).toBe("");
    expect(page.window.localStorage.length).toBe(0);
    page.dom.window.close();
  });

  it("reuses a hidden page-specific success banner without creating a second one", () => {
    const page = mount('<form id="diagnostic-form"><input required value="OK"><button type="submit">Enviar</button></form><div id="form-success-banner" class="hidden"></div>');
    const form = page.document.querySelector("form");
    form.dispatchEvent(new page.window.Event("submit", { bubbles: true, cancelable: true }));
    page.timers[0].callback();

    const banner = page.document.getElementById("form-success-banner");
    expect(banner.classList.contains("hidden")).toBe(false);
    expect(banner.querySelectorAll("[data-demo-note]")).toHaveLength(1);
    expect(form.querySelector("[data-demo-confirm]")).toBeNull();
    page.dom.window.close();
  });

  it("updates an existing demo note and completes valid forms without a submit button", () => {
    const page = mount('<form><input id="name"><div data-demo-confirm="true"><p data-demo-note="true">Anterior</p></div></form>');
    const form = page.document.querySelector("form");
    form.querySelector("input").value = "Ana";
    form.dispatchEvent(new page.window.Event("submit", { bubbles: true, cancelable: true }));

    expect(page.timers).toHaveLength(1);
    page.timers[0].callback();
    const notes = page.document.querySelectorAll("[data-demo-note]");
    expect(notes).toHaveLength(1);
    expect(notes[0].textContent).toContain("no se han enviado ni almacenado datos reales");
    expect(page.document.querySelectorAll("[data-demo-confirm]")).toHaveLength(1);
    page.dom.window.close();
  });

  it.each([
    ["calc-form", "calc-result"],
    ["final-lead-form", "final-confirm"],
  ])("reuses the page-level result banner for %s", (formId, bannerId) => {
    const page = mount(`<form id="${formId}"><input required value="OK"><button type="submit">Enviar</button></form><div id="${bannerId}" class="hidden"></div>`);
    const form = page.document.querySelector("form");
    form.dispatchEvent(new page.window.Event("submit", { bubbles: true, cancelable: true }));
    page.timers[0].callback();

    const banner = page.document.getElementById(bannerId);
    expect(banner.classList.contains("hidden")).toBe(false);
    expect(banner.querySelector("[data-demo-note]")?.textContent).toContain("no se han enviado ni almacenado datos reales");
    expect(form.querySelector("[data-demo-confirm]")).toBeNull();
    page.dom.window.close();
  });
});
