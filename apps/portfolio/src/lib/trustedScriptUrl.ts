const allowedScriptUrls = new Set([
  '/zero-breakdown/principal.js',
  '/zero-breakdown/fontaneria.js',
  '/zero-breakdown/electricidad.js',
  '/zero-breakdown/climatizacion.js',
  'https://www.google.com/recaptcha/enterprise.js?render=explicit&hl=es&trustedtypes=true',
  'https://www.googletagmanager.com/gtm.js?id=GTM-P8CDP9X6',
]);

const trustedScriptUrlPolicy = globalThis.trustedTypes?.createPolicy(
  'zerocode-script-url',
  {
    createScriptURL: (value) => {
      if (!allowedScriptUrls.has(value)) {
        throw new TypeError('Unexpected script URL.');
      }
      return value;
    },
  },
);

/** Trust only the app's fixed local demos and explicitly configured vendors. */
export function trustedScriptUrl(value: string): string {
  return (trustedScriptUrlPolicy?.createScriptURL(value) ?? value) as string;
}
