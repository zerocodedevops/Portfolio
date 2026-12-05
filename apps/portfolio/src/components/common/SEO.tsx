import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

type JsonLdTrustedTypes = {
  createPolicy(
    name: string,
    rules: { createScript(value: string): string },
  ): { createScript(value: string): unknown };
};

const trustedTypes = (globalThis as typeof globalThis & {
  trustedTypes?: JsonLdTrustedTypes;
}).trustedTypes;

const jsonLdPolicy = trustedTypes?.createPolicy('jsonld', {
  createScript: (value) => value,
});

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url?: string;
  jsonLd?: Record<string, unknown>;
}

export function Seo({
  title,
  description,
  keywords,
  image = `${import.meta.env.VITE_SITE_URL || 'https://zerocode-devops.com'}/og-image.webp`,
  url = globalThis.location?.href || import.meta.env.VITE_SITE_URL || 'https://zerocode-devops.com',
  jsonLd,
}: Readonly<SEOProps>) {
  const siteTitle = 'Diseño Web para Autónomos y Pymes en Madrid y Rivas | ZeroCode';
  const siteUrl = import.meta.env.VITE_SITE_URL || 'https://zerocode-devops.com';
  const canonical = new URL(url || globalThis.location?.href || siteUrl, siteUrl);
  canonical.search = '';
  canonical.hash = '';
  if (canonical.pathname.length > 1) {
    canonical.pathname = canonical.pathname.replace(/\/+$/, '');
  }
  const canonicalUrl = canonical.toString();
  const pageTitle = title === 'Home'
    ? siteTitle
    : title.endsWith('| ZeroCode')
      ? title
      : `${title} | ZeroCode`;

  useEffect(() => {
    const existing = document.querySelector('script[data-zerocode-jsonld]');
    existing?.remove();
    if (!jsonLd) return;

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.zerocodeJsonld = 'true';
    const serialized = JSON.stringify(jsonLd).replace(/[<>&\u2028\u2029]/g, (char) => ({
      '<': '\\u003c',
      '>': '\\u003e',
      '&': '\\u0026',
      '\u2028': '\\u2028',
      '\u2029': '\\u2029',
    })[char] ?? char);
    script.textContent = (jsonLdPolicy?.createScript(serialized) ?? serialized) as string;
    document.head.append(script);

    return () => script.remove();
  }, [jsonLd]);

  return (
    <Helmet>
      {/* Basic */}
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}

      {/* Open Graph */}
      <meta
        property="og:title"
        content={pageTitle}
      />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content="website" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta
        name="twitter:title"
        content={pageTitle}
      />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      <link rel="canonical" href={canonicalUrl} />
    </Helmet>
  );
}
