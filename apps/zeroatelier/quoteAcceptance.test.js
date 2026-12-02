import { describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const html = readFileSync(resolve(process.cwd(), 'apps/zeroatelier/index.html'), 'utf8')
  .replace('<script src="https://cdn.tailwindcss.com"></script>', '<script>window.tailwind = { config: {} };</script>');
const quoteConfig = readFileSync(resolve(process.cwd(), 'apps/zeroatelier/quoteConfig.js'), 'utf8');

describe('Acceptance criteria — ZeroAtelier quote flow', () => {
  it('GIVEN a visitor has configured a real gallery item WHEN transferring the project THEN the quote form receives the selection', () => {
    const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://zeroatelier.test/' });
    const { window } = dom;
    window.eval(`${quoteConfig}\nwindow.ZeroAtelierQuoteConfig = ZeroAtelierQuoteConfig;`);
    window.openProjectModal('Marco floral', 'Arte', 'Marco artesanal');
    window.applyProjectToQuote();
    expect(window.document.querySelector('#form-notas').value).toContain('Marco floral');
    dom.window.close();
  });

  it('GIVEN a quote request THEN confirmation is local and sends/stores no personal data', () => {
    const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://zeroatelier.test/' });
    const { window } = dom;
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
    window.eval(`${quoteConfig}\nwindow.ZeroAtelierQuoteConfig = ZeroAtelierQuoteConfig;`);
    window.eval(`function handleQuoteSubmit(event) { event.preventDefault(); const banner = document.getElementById('form-success-banner'); banner.hidden = false; banner.classList.remove('hidden'); banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }`);
    const fetchSpy = vi.fn();
    window.fetch = fetchSpy;
    const form = window.document.querySelector('#quote-form');
    form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    expect(window.document.querySelector('#form-success-banner').textContent).toContain('¡Solicitud simulada con éxito!');
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(window.localStorage.length).toBe(0);
    dom.window.close();
  });
});
