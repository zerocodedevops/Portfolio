type TrustedHtmlPolicy = { createHTML(value: string): unknown };
type TrustedTypesApi = {
  createPolicy(name: string, rules: { createHTML(value: string): string }): TrustedHtmlPolicy;
};

const trustedTypesApi = (globalThis as typeof globalThis & { trustedTypes?: TrustedTypesApi }).trustedTypes;
const schemaPolicy = trustedTypesApi?.createPolicy('jsonld', {
  createHTML: (value) => value,
});

/** Escape JSON-LD for a script raw-text element and satisfy the site's Trusted Types policy. */
export function schemaMarkup(value: unknown): string {
  const json = JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (character) => ({
    '<': '\\u003c',
    '>': '\\u003e',
    '&': '\\u0026',
    '\u2028': '\\u2028',
    '\u2029': '\\u2029',
  })[character] ?? character);
  return (schemaPolicy?.createHTML(json) ?? json) as string;
}
