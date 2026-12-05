import { describe, expect, it } from 'vitest';
import { schemaMarkup } from '../../src/core/seo/schemaMarkup';

describe('JSON-LD script safety', () => {
  it('keeps script-like FAQ text inside one inert JSON-LD script', () => {
    const question = '</script><img src=x onerror=alert(1)>&';
    const markup = schemaMarkup({ mainEntity: [{ name: question, acceptedAnswer: { text: 'Respuesta' } }] });
    const schema = JSON.parse(markup);
    expect(schema.mainEntity[0].name).toBe(question);
    expect(markup).toContain('\\u003c/script\\u003e');
    expect(markup).not.toContain('</script>');
  });

  it('escapes script-closing content in business metadata', () => {
    const markup = schemaMarkup({ name: 'Demo', description: '</script><script>alert(1)</script>' });
    const schema = JSON.parse(markup);
    expect(schema.description).toBe('</script><script>alert(1)</script>');
    expect(markup).not.toContain('</script>');
  });
});
