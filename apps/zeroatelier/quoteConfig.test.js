import { describe, expect, it } from "vitest";
import quoteConfig from "./quoteConfig.js";

const {
  DEFAULT_QUOTE_CONFIG,
  createDefaultQuoteConfig,
  getGlassPreset,
  formatQuoteConfig,
  prependQuoteConfig,
  updateQuoteConfig,
  updateQuoteConfigOption,
} = quoteConfig;

describe("ZeroAtelier quote configuration", () => {
  it("starts with the visible demo defaults", () => {
    expect(createDefaultQuoteConfig()).toEqual(DEFAULT_QUOTE_CONFIG);
    expect(formatQuoteConfig(DEFAULT_QUOTE_CONFIG)).toBe(
      "Moldura: Roble Natural | Passe-partout Blanco Marfil | Vidrio: Cristal óptico estándar",
    );
  });

  it.each([
    ["standard", "0.25", "Cristal óptico estándar seleccionado"],
    ["anti-reflejo", "0.04", "Tratamiento Antirreflejante Ultra HD activado"],
    ["museo", "0.08", "Filtro UV 99% Grado Museo activo"],
  ])("maps glass preset %s to its preview", (type, opacity, label) => {
    expect(getGlassPreset(type)).toEqual({ opacity, label });
  });

  it("returns no preset for an unsupported glass type", () => {
    expect(getGlassPreset("unknown")).toBeNull();
  });

  it("updates a recognized option while preserving the other choices", () => {
    const config = updateQuoteConfig(DEFAULT_QUOTE_CONFIG, { key: "glass", value: "Filtro UV Museo" });
    expect(config).toEqual({ ...DEFAULT_QUOTE_CONFIG, glass: "Filtro UV Museo" });
    expect(DEFAULT_QUOTE_CONFIG.glass).toBe("Cristal óptico estándar");
  });

  it("updates each supported selector key", () => {
    const withMoulding = updateQuoteConfigOption(DEFAULT_QUOTE_CONFIG, "moulding", "Nogal oscuro");
    const withPassepartout = updateQuoteConfigOption(withMoulding, "passepartout", "Gris piedra");
    expect(withPassepartout).toEqual({ moulding: "Nogal oscuro", passepartout: "Gris piedra", glass: DEFAULT_QUOTE_CONFIG.glass });
  });

  it.each([
    { key: "unknown", value: "Valor" },
    { key: "glass", value: "   " },
    { key: "moulding", value: 3 },
  ])("ignores invalid changes %#", (change) => {
    expect(updateQuoteConfig(DEFAULT_QUOTE_CONFIG, change)).toBe(DEFAULT_QUOTE_CONFIG);
  });

  it("prepends the selected configuration to existing notes", () => {
    expect(prependQuoteConfig("Necesito asesoramiento", DEFAULT_QUOTE_CONFIG)).toBe(
      "[Configuración visualizador: Roble Natural, Passe-partout Blanco Marfil, Cristal óptico estándar]\nNecesito asesoramiento",
    );
  });

  it("does not duplicate configuration when the user changes their notes later", () => {
    const notes = "[Configuración visualizador: ya elegida]\nTexto de usuario";
    expect(prependQuoteConfig(notes, DEFAULT_QUOTE_CONFIG)).toBe(notes);
  });
});
