// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import validationModule from "./formValidation.js";
import controllerModule from "./formsController.js";

const { formValidation } = validationModule;
const { initializeForms } = controllerModule;

const field = (overrides = {}) => ({
  value: "",
  type: "text",
  required: false,
  checked: false,
  id: "",
  ...overrides,
});

describe("ZeroPlague form validation", () => {
  it("rejects empty required fields and accepts whitespace-free text", () => {
    expect(formValidation.validate(field({ required: true }))).toMatch(/obligatorio/);
    expect(formValidation.validate(field({ value: "  Ana  ", required: true }))).toBe("");
  });

  it("requires acceptance of a mandatory checkbox", () => {
    expect(formValidation.validate(field({ type: "checkbox", required: true }))).toMatch(/aceptar/);
    expect(formValidation.validate(field({ type: "checkbox", required: true, checked: true }))).toBe("");
  });

  it("validates email format and its minimum domain suffix", () => {
    expect(formValidation.validate(field({ type: "email", value: "ana@dominio" }))).toMatch(/correo/);
    expect(formValidation.validate(field({ type: "email", value: "ana@dominio.es" }))).toBe("");
  });

  it("validates phone characters and length", () => {
    expect(formValidation.validate(field({ type: "tel", value: "123-ABC" }))).toMatch(/teléfono/);
    expect(formValidation.validate(field({ type: "tel", value: "+34 912 345 678" }))).toBe("");
  });

  it.each(["codigo_postal", "postalCode"])("validates five digits for postal code field %s", (id) => {
    expect(formValidation.validate(field({ id, value: "2800" }))).toMatch(/código postal/);
    expect(formValidation.validate(field({ id, value: "28001" }))).toBe("");
  });

  it("does not apply email or phone rules to optional empty fields", () => {
    expect(formValidation.validate(field({ type: "email" }))).toBe("");
    expect(formValidation.validate(field({ type: "tel" }))).toBe("");
  });

  it("renders validation messages as text instead of HTML", () => {
    document.body.innerHTML = '<form><input id="email" name="email"><button type="submit">Enviar</button></form>';
    const message = '<img src=x onerror="window.compromised=true">';
    initializeForms(document, { validate: () => message });

    document.querySelector("form")?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

    const error = document.querySelector("#email-error");
    expect(error?.textContent).toBe("error" + message);
    expect(error?.querySelector("img")).toBeNull();
    expect(window.compromised).toBeUndefined();
  });
});
