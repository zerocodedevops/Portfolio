import DOMPurify from 'dompurify';

/** Sanitize authored article markup before inserting it into the page. */
export function sanitizeArticleHtml(html: string): string {
  return DOMPurify.sanitize(html);
}
