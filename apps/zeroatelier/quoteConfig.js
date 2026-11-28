const DEFAULT_QUOTE_CONFIG = Object.freeze({
  moulding: "Roble Natural",
  passepartout: "Blanco Marfil",
  glass: "Cristal óptico estándar",
});

function createDefaultQuoteConfig() {
  return { ...DEFAULT_QUOTE_CONFIG };
}

const GLASS_PRESETS = Object.freeze({
  standard: Object.freeze({ opacity: "0.25", label: "Cristal óptico estándar seleccionado" }),
  "anti-reflejo": Object.freeze({ opacity: "0.04", label: "Tratamiento Antirreflejante Ultra HD activado" }),
  museo: Object.freeze({ opacity: "0.08", label: "Filtro UV 99% Grado Museo activo" }),
});

function getGlassPreset(type) {
  return GLASS_PRESETS[type] ?? null;
}

function updateQuoteConfigOption(config, key, value) {
  if (!Object.hasOwn(config, key) || typeof value !== "string" || !value.trim()) return config;
  return { ...config, [key]: value.trim() };
}

function updateQuoteConfig(config, change) {
  return updateQuoteConfigOption(config, change.key, change.value);
}

function formatQuoteConfig(config) {
  return `Moldura: ${config.moulding} | Passe-partout ${config.passepartout} | Vidrio: ${config.glass}`;
}

function prependQuoteConfig(notes, config) {
  const marker = "Configuración visualizador:";
  if (notes.includes(marker)) return notes;
  return `[${marker} ${config.moulding}, Passe-partout ${config.passepartout}, ${config.glass}]\n${notes}`;
}

if (typeof window !== "undefined") {
  window.ZeroAtelierQuoteConfig = {
    createDefaultQuoteConfig,
    updateQuoteConfigOption,
    getGlassPreset,
    formatQuoteConfig,
    prependQuoteConfig,
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    DEFAULT_QUOTE_CONFIG,
    GLASS_PRESETS,
    createDefaultQuoteConfig,
    updateQuoteConfig,
    updateQuoteConfigOption,
    getGlassPreset,
    formatQuoteConfig,
    prependQuoteConfig,
  };
}
