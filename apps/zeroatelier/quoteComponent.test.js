import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';

const workspaceRoot = process.cwd().includes(`apps${process.platform === 'win32' ? '\\' : '/'}zeroplague`)
  ? resolve(process.cwd(), '..', 'zeroatelier')
  : resolve(process.cwd(), 'apps/zeroatelier');
const html = readFileSync(resolve(workspaceRoot, 'index.html'), 'utf8');
const htmlWithLocalTailwindStub = html.replace(
  '<script src="https://cdn.tailwindcss.com"></script>',
  '<script>window.tailwind = { config: {} };</script>',
);
const quoteConfigSource = readFileSync(resolve(workspaceRoot, 'quoteConfig.js'), 'utf8');
const cspSource = readFileSync(resolve(workspaceRoot, 'zeroatelier-csp.js'), 'utf8');

describe('ZeroAtelier integrated gallery and quote component', () => {
  let dom;
  let window;
  let document;

  beforeEach(() => {
    dom = new JSDOM(htmlWithLocalTailwindStub, { runScripts: 'dangerously', url: 'https://zeroatelier.test/' });
    ({ window } = dom);
    ({ document } = window);
    window.eval(`${quoteConfigSource}\nwindow.ZeroAtelierQuoteConfig = ZeroAtelierQuoteConfig;`);
    window.eval(cspSource);
    window.HTMLElement.prototype.scrollIntoView = () => {};
    document.getElementById('contacto').scrollIntoView = () => {};
  });

  afterEach(() => dom.window.close());

  it('filters gallery cards and restores all cards with the Todo filter', () => {
    const items = [...document.querySelectorAll('#gallery-grid .gallery-item')];
    const sportButton = [...document.querySelectorAll('#gallery-filter-buttons .gallery-btn')]
      .find((button) => button.textContent.trim() === 'Deporte');

    window.filterGallery('deporte', sportButton);

    const visibleSports = items.filter((item) => item.style.display !== 'none');
    expect(visibleSports.length).toBeGreaterThan(0);
    expect(visibleSports.every((item) => item.dataset.category.split(/\s+/).includes('deporte'))).toBe(true);
    expect(sportButton.classList.contains('bg-primary')).toBe(true);

    const allButton = [...document.querySelectorAll('#gallery-filter-buttons .gallery-btn')]
      .find((button) => button.textContent.trim() === 'Todo');
    window.filterGallery('todo', allButton);
    expect(items.filter((item) => item.style.display !== 'none')).toHaveLength(items.length);
  });

  it('opens a project detail and transfers its title to the quote notes', () => {
    const modal = document.querySelector('#project-modal');
    const notes = document.querySelector('#form-notas');

    window.openProjectModal('Marco floral', 'Arte', 'Marco artesanal con cristal museo');
    expect(modal.hidden).toBe(false);
    expect(document.querySelector('#modal-title').textContent).toBe('Marco floral');
    expect(document.querySelector('#modal-category').textContent).toBe('Especialidad: ARTE');
    expect(document.querySelector('#modal-description').textContent).toBe('Marco artesanal con cristal museo');

    window.applyProjectToQuote();
    expect(notes.value).toContain('Marco floral');
    window.closeProjectModal();
    expect(modal.hidden).toBe(true);
  });

  it('transfers actual moulding, passe-partout, and glass choices into the request', () => {
    const moulding = [...document.querySelectorAll('.moulding-opt')]
      .find((button) => button.textContent.includes('Wengué Oscuro'));
    const passepartout = [...document.querySelectorAll('.pp-opt')]
      .find((button) => button.textContent.includes('Crema'));

    moulding.click();
    passepartout.click();
    document.querySelector('#configurador input[value="anti-reflejo"]').click();

    expect(document.querySelector('#preview-caption').textContent).toContain('Madera Oscura Wengué');
    expect(document.querySelector('#preview-caption').textContent).toContain('Crema Cálido');
    expect(document.querySelector('#preview-caption').textContent).toContain('Antirreflejante');

    window.transferCustomConfigToForm();
    expect(document.querySelector('#form-config-specs').classList.contains('hidden')).toBe(false);
    expect(document.querySelector('#form-config-text').textContent).toContain('Madera Oscura Wengué');
    expect(document.querySelector('#form-config-text').textContent).toContain('Crema Cálido');
    expect(document.querySelector('#form-notas').value).toContain('Configuración visualizador:');
    expect(document.querySelector('#frame-glass-layer').style.opacity).toBe('0.04');
  });

  it('handles quote submission locally without network calls and shows the simulated confirmation', () => {
    const form = document.querySelector('#quote-form');
    const banner = document.querySelector('#form-success-banner');
    const fetchRequest = window.fetch = vi.fn();
    const xhrRequest = window.XMLHttpRequest = vi.fn();

    const event = new window.Event('submit', { bubbles: true, cancelable: true });
    form.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(banner.hidden).toBe(false);
    expect(banner.textContent).toContain('¡Solicitud simulada con éxito!');
    expect(fetchRequest).not.toHaveBeenCalled();
    expect(xhrRequest).not.toHaveBeenCalled();
    expect(window.localStorage.length).toBe(0);
  });
});
