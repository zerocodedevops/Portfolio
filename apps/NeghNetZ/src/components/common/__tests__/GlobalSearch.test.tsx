// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { GlobalSearch } from '../GlobalSearch';

vi.mock('@heroicons/react/24/outline', () => ({
  MagnifyingGlassIcon: () => null,
  DocumentTextIcon: () => null,
  UserGroupIcon: () => null,
  CalendarIcon: () => null,
  ExclamationTriangleIcon: () => null,
  CurrencyEuroIcon: () => null,
}));

vi.mock('cmdk', async () => {
  const React = await import('react');
  const Dialog = ({ open, onOpenChange, children, ...props }: { open: boolean; onOpenChange: (open: boolean) => void; children: React.ReactNode }) => {
    React.useEffect(() => {
      if (!open) return undefined;
      const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onOpenChange(false); };
      document.addEventListener('keydown', onKeyDown);
      return () => document.removeEventListener('keydown', onKeyDown);
    }, [open, onOpenChange]);
    return open ? React.createElement('div', { ...props, role: 'dialog' }, children) : null;
  };
  const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => React.createElement('input', props);
  const List = ({ children }: { children: React.ReactNode }) => React.createElement('div', null, children);
  const Group = ({ children }: { children: React.ReactNode }) => React.createElement('section', null, children);
  const Empty = ({ children }: { children: React.ReactNode }) => React.createElement('p', null, children);
  const Item = ({ children, onSelect }: { children: React.ReactNode; onSelect?: () => void }) => React.createElement('button', { role: 'option', onClick: onSelect }, children);
  const Command = Object.assign(() => null, { Dialog, Input, List, Group, Empty, Item });
  return { Command };
});

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function LocationProbe() {
  const location = useLocation();
  return createElement('output', { 'data-testid': 'location' }, location.pathname);
}

describe('GlobalSearch', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    document.body.replaceChildren();
  });

  function render() {
    act(() => root.render(createElement(MemoryRouter, { initialEntries: ['/'] },
      createElement(GlobalSearch),
      createElement(Routes, null,
        createElement(Route, { path: '/', element: createElement('p', null, 'HOME') }),
        createElement(Route, { path: '*', element: createElement('p', null, 'DESTINATION_PAGE') }),
      ),
      createElement(LocationProbe),
    )));
  }

  function pressKey(target: EventTarget, key: string, options: KeyboardEventInit = {}) {
    act(() => target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...options })));
  }

  it('opens with the visible search control and closes with Escape', () => {
    render();
    expect(host.textContent).toContain('Buscar...');
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();

    act(() => {
      const button = [...host.querySelectorAll('button')].find((item) => item.textContent?.includes('Buscar...'));
      button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();

    pressKey(document, 'Escape');
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();

    act(() => {
      const button = [...host.querySelectorAll('button')].find((item) => item.textContent?.includes('Buscar...'));
      button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    act(() => {
      document.body.querySelector<HTMLElement>('[class*="fixed inset-0 bg-black/50"]')
        ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it('opens from Ctrl+K and presents its navigation actions', () => {
    render();
    pressKey(document, 'k', { ctrlKey: true });

    const input = document.body.querySelector<HTMLInputElement>('input[placeholder="¿Qué estás buscando?"]');
    expect(input).not.toBeNull();
    expect(input).not.toBeNull();
    expect(document.body.textContent).toContain('Reservas');
    expect(document.body.textContent).toContain('Incidencias');
  });

  it('navigates to the selected destination and closes the palette', () => {
    render();
    pressKey(document, 'k', { metaKey: true });

    const option = [...document.body.querySelectorAll<HTMLElement>('[role="option"]')]
      .find((item) => item.textContent?.includes('Reservas'));
    expect(option).toBeDefined();
    act(() => option?.dispatchEvent(new MouseEvent('click', { bubbles: true })));

    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/reservas');
    expect(host.textContent).toContain('DESTINATION_PAGE');
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it('connects each menu action to its intended application route', () => {
    render();
    const destinations = [
      ['Inicio', '/'],
      ['Incidencias', '/incidencias'],
      ['Documentos', '/documentos'],
      ['Reservas', '/reservas'],
      ['Gastos', '/gastos'],
      ['Ver mi perfil', '/perfil'],
    ];

    for (const [label, path] of destinations) {
      if (document.body.querySelector('[role="dialog"]') === null) pressKey(document, 'k', { ctrlKey: true });
      const option = [...document.body.querySelectorAll<HTMLElement>('[role="option"]')]
        .find((item) => item.textContent?.includes(label));
      expect(option, `missing menu item ${label}`).toBeDefined();
      act(() => option?.dispatchEvent(new MouseEvent('click', { bubbles: true })));
      expect(host.querySelector('[data-testid="location"]')?.textContent).toBe(path);
      expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    }
  });

  it('removes the global keyboard shortcut when unmounted', () => {
    render();
    act(() => root.unmount());
    root = createRoot(host);
    pressKey(document, 'k', { ctrlKey: true });
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });
});
