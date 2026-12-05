import DOMPurify from 'dompurify';

/** Sanitize authored article markup before inserting it into the page. */
export function sanitizeArticleHtml(html: string): string {
  return DOMPurify.sanitize(html, { RETURN_TRUSTED_TYPE: true }) as unknown as string;
}

/** Sanitize authored markup and preserve TrustedHTML for enforced CSP sinks. */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, { RETURN_TRUSTED_TYPE: true }) as unknown as string;
}
