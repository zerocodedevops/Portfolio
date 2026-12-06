import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse, serializeOuter } from 'parse5';
import { JSDOM } from 'jsdom';

const html = readFileSync(resolve(process.cwd(), 'apps/zerorisk/index.html'), 'utf8');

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
const handlerNode = findNode(documentTree, (node) => node.tagName === 'script'
  && node.attrs?.some(({ name, value }) => name === 'id' && value === 'contact-form-handler'));
const contactFormHandler = handlerNode?.childNodes?.map((node) => node.value ?? '').join('') ?? '';

describe('ZeroRisk contact form event handler', () => {
  it('prevents navigation and reveals the local simulation notice', () => {
    expect(contactFormHandler).toContain('addEventListener("submit"');
    expect(form?.attrs?.some(({ name }) => name === 'onsubmit')).toBe(false);
    const component = new JSDOM(`${serializeOuter(form)}<script>${contactFormHandler}</script>`, {
      runScripts: 'dangerously',
    });
    const formElement = component.window.document.querySelector('#contact-advisory-form');
    const feedback = component.window.document.querySelector('#form-feedback');
    const event = new component.window.Event('submit', { bubbles: true, cancelable: true });

    formElement.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(feedback.hidden).toBe(false);
    expect(feedback.classList.contains('hidden')).toBe(false);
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

describe('ZeroRisk contact form component', () => {
  it('blocks invalid submissions and shows the simulation result after a valid submission', () => {
    const component = new JSDOM(`${serializeOuter(form)}<script>${contactFormHandler}</script>`, {
      runScripts: 'dangerously',
      url: 'https://zerorisk.test/',
    });
    const { document } = component.window;
    const formElement = document.querySelector('#contact-advisory-form');
    const feedback = document.querySelector('#form-feedback');

    formElement.requestSubmit();
    expect(feedback.hidden).toBe(true);

    document.querySelector('#contact-name').value = 'Prueba QA';
    document.querySelector('#contact-company').value = 'energia';
    document.querySelector('#contact-email').value = 'email-invalido';
    document.querySelector('#contact-phone').value = '+34 600 000 000';
    document.querySelector('#contact-consent').checked = true;
    formElement.requestSubmit();
    expect(feedback.hidden).toBe(true);

    document.querySelector('#contact-email').value = 'qa@example.invalid';
    formElement.requestSubmit();
    expect(feedback.hidden).toBe(false);
    expect(feedback.classList.contains('hidden')).toBe(false);
    expect(feedback.textContent).toContain('Simulación completada');
    expect(Object.keys(component.window.localStorage)).toHaveLength(0);
    component.window.close();
  });
});

describe('ZeroRisk brand mark resilience', () => {
  it('keeps the hero and both crests local without Google image hosts', () => {
    expect(html.match(/data-brand-mark="vanguard-crest"/g)).toHaveLength(2);
    expect(html).not.toContain('googleusercontent.com');
    expect(html).toContain('src="/assets/projects/thumbnails/project-zerorisk.webp"');
  });
});
