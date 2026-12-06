import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse, serializeOuter } from 'parse5';
import { JSDOM } from 'jsdom';

const html = readFileSync(resolve(process.cwd(), 'apps/zerorisk/index.html'), 'utf8');
const contactDemoSource = readFileSync(resolve(process.cwd(), 'apps/zerorisk/contact-demo.js'), 'utf8');

function findNode(node, predicate) {
  if (predicate(node)) return node;
  for (const child of node.childNodes ?? []) {
    const found = findNode(child, predicate);
    if (found) return found;
  }
  return null;
}

const documentTree = parse(html);
const form = findNode(documentTree, (node) => node.tagName === 'form'
  && node.attrs?.some(({ name, value }) => name === 'id' && value === 'contact-advisory-form'));
const heroImage = findNode(documentTree, (node) => node.tagName === 'img'
  && node.attrs?.some(({ name, value }) => name === 'alt' && value === 'Equipo técnico revisando planos de seguridad industrial'));
const heroImageSource = heroImage?.attrs?.find(({ name }) => name === 'src')?.value;

function createFormComponent() {
  const component = new JSDOM(serializeOuter(form), { runScripts: 'dangerously', url: 'https://zerorisk.test/' });
  component.window.eval(contactDemoSource);
  component.window.document.dispatchEvent(new component.window.Event('DOMContentLoaded'));
  return component;
}

function submitLikeBrowser(formElement) {
  if (!formElement.checkValidity()) return null;
  const event = new formElement.ownerDocument.defaultView.Event('submit', { bubbles: true, cancelable: true });
  formElement.dispatchEvent(event);
  return event;
}
describe('ZeroRisk contact form handler', () => {
  it('loads the external handler, prevents navigation, and reveals the local simulation notice', () => {
    const component = new JSDOM(html, { runScripts: 'dangerously', url: 'https://zerorisk.test/' });
    const { document, Event } = component.window;
    component.window.eval(contactDemoSource);
    document.dispatchEvent(new Event('DOMContentLoaded'));
    const formElement = document.querySelector('#contact-advisory-form');
    const feedback = document.querySelector('#form-feedback');
    const event = new Event('submit', { bubbles: true, cancelable: true });

    formElement.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(feedback.hidden).toBe(false);
    expect(feedback.classList.contains('hidden')).toBe(false);
    expect(Object.keys(component.window.localStorage)).toHaveLength(0);
    component.window.close();
  });

  it('keeps the notice copy explicit that the demo sends and stores nothing', () => {
    const feedbackNode = findNode(documentTree, (node) => node.tagName === 'div'
      && node.attrs?.some(({ name, value }) => name === 'id' && value === 'form-feedback'));
    const textContent = (node) => [node.value ?? '', ...(node.childNodes ?? []).map(textContent)].join(' ');

    expect(textContent(feedbackNode)).toContain('No se han enviado ni guardado tus datos');
    expect(textContent(feedbackNode)).toContain('nadie contactará');
  });

  it('enforces native required/email/consent validation while leaving the message optional', () => {
    const dom = new JSDOM(html);
    const form = dom.window.document.querySelector('#contact-advisory-form');
    const requiredFields = [...form.querySelectorAll('[required]')];

    expect(requiredFields.map((field) => field.id)).toEqual([
      'contact-name', 'contact-company', 'contact-email', 'contact-phone', 'contact-urgency', 'contact-consent',
    ]);
    expect(form.checkValidity()).toBe(false);

    dom.window.document.querySelector('#contact-name').value = 'Prueba QA';
    dom.window.document.querySelector('#contact-company').value = 'energia';
    dom.window.document.querySelector('#contact-email').value = 'correo-invalido';
    dom.window.document.querySelector('#contact-phone').value = '+34 600 000 000';
    dom.window.document.querySelector('#contact-consent').checked = true;
    expect(form.checkValidity()).toBe(false);

    dom.window.document.querySelector('#contact-email').value = 'qa@example.invalid';
    expect(form.checkValidity()).toBe(true);
    expect(dom.window.document.querySelector('#contact-message').required).toBe(false);
    dom.window.close();
  });
});

describe('ZeroRisk hero image asset', () => {
  it('uses the existing same-origin ZeroRisk image included in the portfolio build', () => {
    expect(heroImageSource).toBe('/assets/projects/thumbnails/project-zerorisk.webp');
    expect(existsSync(resolve(process.cwd(), 'apps/portfolio/public', heroImageSource.slice(1)))).toBe(true);
  });
});

describe('ZeroRisk contact form component', () => {
  it('GIVEN a valid advisory request WHEN submitted THEN confirms only the local simulation', () => {
    const component = createFormComponent();
    const { document } = component.window;
    const formElement = document.querySelector('#contact-advisory-form');
    const feedback = document.querySelector('#form-feedback');
    document.querySelector('#contact-name').value = 'Prueba QA';
    document.querySelector('#contact-company').value = 'energia';
    document.querySelector('#contact-email').value = 'qa@example.invalid';
    document.querySelector('#contact-phone').value = '+34 600 000 000';
    document.querySelector('#contact-urgency').value = 'auditoria-inmediata';
    document.querySelector('#contact-consent').checked = true;
    const event = submitLikeBrowser(formElement);

    expect(event.defaultPrevented).toBe(true);
    expect(formElement.checkValidity()).toBe(true);
    expect(feedback.hidden).toBe(false);
    expect(feedback.textContent).toContain('Simulación completada');
    expect(Object.keys(component.window.localStorage)).toHaveLength(0);
    component.window.close();
  });

  it('blocks invalid submissions and shows the simulation result after a valid submission', () => {
    const component = createFormComponent();
    const { document } = component.window;
    const formElement = document.querySelector('#contact-advisory-form');
    const feedback = document.querySelector('#form-feedback');

    expect(submitLikeBrowser(formElement)).toBeNull();
    expect(feedback.hidden).toBe(true);

    document.querySelector('#contact-name').value = 'Prueba QA';
    document.querySelector('#contact-company').value = 'energia';
    document.querySelector('#contact-email').value = 'email-invalido';
    document.querySelector('#contact-phone').value = '+34 600 000 000';
    document.querySelector('#contact-consent').checked = true;
    expect(submitLikeBrowser(formElement)).toBeNull();
    expect(feedback.hidden).toBe(true);

    document.querySelector('#contact-email').value = 'qa@example.invalid';
    expect(submitLikeBrowser(formElement).defaultPrevented).toBe(true);
    expect(feedback.hidden).toBe(false);
    expect(feedback.classList.contains('hidden')).toBe(false);
    expect(feedback.textContent).toContain('Simulación completada');
    expect(Object.keys(component.window.localStorage)).toHaveLength(0);
    component.window.close();
  });
});
