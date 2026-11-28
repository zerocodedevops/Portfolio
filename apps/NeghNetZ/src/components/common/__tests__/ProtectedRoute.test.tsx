// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { loginAsAdmin, loginAsOwner, signOut } from '../../../demo/demoAuth';
import { resetDemoStore, db, deleteDoc, doc, getDoc, setDoc } from '../../../demo/demoStore';
import { DEMO_ADMIN_UID, DEMO_OWNER_UID } from '../../../demo/demoConstants';
import type { DemoDocSnapshot } from '../../../demo/demoTypes';
import ProtectedRoute from '../ProtectedRoute';

vi.mock('../../layouts/AdminLayout', () => ({ default: () => createElement('main', null, 'ADMIN_LAYOUT', createElement(Outlet)) }));
vi.mock('../../layouts/VecinoLayout', () => ({ default: () => createElement('main', null, 'VECINO_LAYOUT', createElement(Outlet)) }));

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function LocationProbe() {
  const location = useLocation();
  return createElement('output', { 'data-testid': 'location' }, location.pathname);
}

describe('ProtectedRoute', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    resetDemoStore();
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });

  afterEach(async () => {
    await act(async () => { await signOut(); });
    act(() => root.unmount());
    host.remove();
  });

  async function mount(requiredRole?: string) {
    await act(async () => {
      root.render(createElement(MemoryRouter, { initialEntries: ['/protected'] },
        createElement(Routes, null,
          createElement(Route, { path: '/login', element: createElement('p', null, 'LOGIN') }),
          createElement(Route, { path: '/dashboard', element: createElement('p', null, 'DASHBOARD') }),
          createElement(Route, { path: '/protected', element: createElement(ProtectedRoute, { requiredRole }) },
            createElement(Route, { index: true, element: createElement('p', null, 'OUTLET') }),
          ),
        ),
        createElement(LocationProbe),
      ));
    });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
  }

  it('redirects unauthenticated users to login', async () => {
    await mount();
    expect(host.textContent).toContain('LOGIN');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/login');
  });

  it('allows an approved owner on the general route and rejects the admin route', async () => {
    await act(async () => { loginAsOwner(); });
    await mount();
    expect(host.textContent).toContain('VECINO_LAYOUT');

    act(() => root.unmount());
    root = createRoot(host);
    await act(async () => { root.render(createElement(MemoryRouter, { initialEntries: ['/protected'] },
      createElement(Routes, null,
        createElement(Route, { path: '/dashboard', element: createElement('p', null, 'DASHBOARD') }),
        createElement(Route, { path: '/protected', element: createElement(ProtectedRoute, { requiredRole: 'administrador' }) }),
      ),
      createElement(LocationProbe),
    )); });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
    expect(host.textContent).toContain('DASHBOARD');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/dashboard');
  });

  it('allows a seeded board executive to enter the admin route', async () => {
    await act(async () => { loginAsAdmin(); });
    await mount('administrador');
    expect(host.textContent).toContain('ADMIN_LAYOUT');
    expect(host.textContent).toContain('OUTLET');
  });

  it('redirects a pending non-admin resident to login', async () => {
    await act(async () => { loginAsOwner(); });
    await act(async () => {
      await setDoc(doc(db, 'vecinos', DEMO_OWNER_UID), { estado: 'pendienteValidacion' }, { merge: true });
    });
    await mount();
    expect(host.textContent).toContain('LOGIN');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/login');
  });

  it('keeps a pending administrator eligible for administration access', async () => {
    await act(async () => { loginAsAdmin(); });
    await act(async () => {
      await setDoc(doc(db, 'vecinos', DEMO_ADMIN_UID), { estado: 'pendiente_de_confirmacion' }, { merge: true });
    });
    await mount('administrador');
    expect(host.textContent).toContain('ADMIN_LAYOUT');
  });

  it('redirects to login when the authenticated user has no resident profile', async () => {
    await act(async () => { loginAsOwner(); });
    await act(async () => {
      await deleteDoc(doc(db, 'usuariosAcceso', DEMO_OWNER_UID));
      await deleteDoc(doc(db, 'vecinoIdentidades', 'vecino.portal2.1a@neighnet.com'));
    });
    await mount();
    expect(host.textContent).toContain('LOGIN');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/login');
  });

  it('fails closed when resolving the resident profile throws', async () => {
    const error = new Error('profile lookup failed');
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const profileModule = await import('../../../firebase/residentProfile');
    const lookup = vi.spyOn(profileModule, 'findResidentProfile').mockRejectedValueOnce(error);
    await act(async () => { loginAsOwner(); });

    await mount();

    expect(host.textContent).toContain('LOGIN');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/login');
    expect(consoleError).toHaveBeenCalledWith('No se pudo resolver la ficha del vecino:', error);
    lookup.mockRestore();
    consoleError.mockRestore();
  });

  it('revokes access if the resident profile is removed after the route loads', async () => {
    await act(async () => { loginAsOwner(); });
    await mount();
    expect(host.textContent).toContain('VECINO_LAYOUT');

    await act(async () => { await deleteDoc(doc(db, 'vecinos', DEMO_OWNER_UID)); });

    expect(host.textContent).toContain('LOGIN');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/login');
  });

  it('ignores a stale profile lookup after auth changes to another account', async () => {
    let resolveOldLookup!: (profile: DemoDocSnapshot | null) => void;
    const staleLookup = new Promise<DemoDocSnapshot | null>((resolve) => { resolveOldLookup = resolve; });
    const profileModule = await import('../../../firebase/residentProfile');
    const lookup = vi.spyOn(profileModule, 'findResidentProfile')
      .mockImplementationOnce(() => staleLookup)
      .mockImplementationOnce((user) => getDoc<Record<string, unknown>>(doc(db, 'vecinos', user.uid)));
    await act(async () => { loginAsOwner(); });
    await mount();

    await act(async () => { loginAsAdmin(); });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
    expect(host.textContent).toContain('ADMIN_LAYOUT');

    await act(async () => { resolveOldLookup(await getDoc<Record<string, unknown>>(doc(db, 'vecinos', DEMO_OWNER_UID))); });
    expect(host.textContent).toContain('ADMIN_LAYOUT');
    expect(host.textContent).not.toContain('VECINO_LAYOUT');
    lookup.mockRestore();
  });
});
