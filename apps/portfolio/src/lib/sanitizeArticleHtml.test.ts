// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { sanitizeArticleHtml } from './sanitizeArticleHtml';

describe('sanitizeArticleHtml', () => {
  it('preserves safe article markup while removing script execution', () => {
    const result = sanitizeArticleHtml(
      '<h2>Consejo</h2><p>Texto seguro</p><script>window.compromised = true</script>',
    );

    expect(result).toContain('<h2>Consejo</h2>');
    expect(result).toContain('<p>Texto seguro</p>');
    expect(result).not.toContain('<script');
    expect(result).not.toContain('window.compromised');
  });

  it('removes unsafe protocols from links', () => {
    const result = sanitizeArticleHtml('<a href="javascript:alert(1)">Abrir</a>');

    expect(result).toBe('<a>Abrir</a>');
  });
});
