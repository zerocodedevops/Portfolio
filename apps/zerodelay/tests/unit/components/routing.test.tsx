import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Layout from '../../../src/components/layout/Layout';
import ScrollToTop from '../../../src/components/common/ScrollToTop';

describe('router helpers and layout', () => {
  afterEach(() => {
    cleanup();
    document.documentElement.classList.remove('has-motion');
    document.querySelector('#target')?.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('scrolls to the top for route changes without a hash', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    render(<MemoryRouter initialEntries={['/zerodelay/']}><ScrollToTop /></MemoryRouter>);
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('scrolls to the matching section when the location has a hash', () => {
    const target = document.createElement('div');
    target.id = 'target';
    const scrollIntoView = vi.fn();
    Object.defineProperty(target, 'scrollIntoView', { value: scrollIntoView });
    document.body.append(target);
    const requestFrame = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0);
      return 1;
    });
    render(<MemoryRouter initialEntries={['/zerodelay/#target']}><ScrollToTop /></MemoryRouter>);
    expect(requestFrame).toHaveBeenCalledOnce();
    expect(scrollIntoView).toHaveBeenCalledOnce();
  });

  it('renders the shared layout shell and child route', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockReturnValue({ matches: false }),
    });
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes><Route element={<Layout />}><Route index element={<h1>Contenido de ruta</h1>} /></Route></Routes>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Contenido de ruta' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('reveals observed content and disconnects the observer when the route unmounts', () => {
    let onEntries: IntersectionObserverCallback | undefined;
    const observe = vi.fn();
    const unobserve = vi.fn();
    const disconnect = vi.fn();
    class MockIntersectionObserver {
      readonly root = null;
      readonly rootMargin = '0px';
      readonly thresholds = [0.12];
      constructor(callback: IntersectionObserverCallback) { onEntries = callback; }
      observe = observe;
      unobserve = unobserve;
      disconnect = disconnect;
      takeRecords = () => [];
    }
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockReturnValue({ matches: false }),
    });
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    Object.defineProperty(window, 'IntersectionObserver', {
      configurable: true,
      value: MockIntersectionObserver,
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/']}>
        <Routes><Route element={<Layout />}><Route index element={<div className="zd-reveal">Contenido observado</div>} /></Route></Routes>
      </MemoryRouter>,
    );
    const reveal = screen.getByText('Contenido observado');
    expect(document.documentElement).toHaveClass('has-motion');
    expect(observe).toHaveBeenCalledWith(reveal);
    onEntries?.([{ isIntersecting: true, target: reveal } as IntersectionObserverEntry], {} as IntersectionObserver);
    expect(reveal).toHaveClass('is-visible');
    expect(unobserve).toHaveBeenCalledWith(reveal);

    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(document.documentElement).not.toHaveClass('has-motion');
  });

  it('honors reduced-motion preference without activating reveal animations', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockReturnValue({ matches: true }),
    });
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes><Route element={<Layout />}><Route index element={<div className="zd-reveal">Contenido estático</div>} /></Route></Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('Contenido estático')).not.toHaveClass('is-visible');
    expect(document.documentElement).not.toHaveClass('has-motion');
  });

  it('makes reveal content visible when IntersectionObserver is unavailable', () => {
    Reflect.deleteProperty(window, 'IntersectionObserver');
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockReturnValue({ matches: false }),
    });
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes><Route element={<Layout />}><Route index element={<div className="zd-reveal">Contenido sin observer</div>} /></Route></Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('Contenido sin observer')).toHaveClass('is-visible');
  });
});
