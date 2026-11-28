// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import * as demoAuth from '../../../demo/demoAuth';
import { loginAsAdmin, loginAsOwner, signOut } from '../../../demo/demoAuth';
import { db, deleteDoc, doc, getDoc, resetDemoStore } from '../../../demo/demoStore';
import { DEMO_OWNER_UID } from '../../../demo/demoConstants';
import type { DemoDocSnapshot, DemoUser } from '../../../demo/demoTypes';
import * as residentProfiles from '../../../firebase/residentProfile';
import Redirector from '../Redirector';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function LocationProbe() {
  const location = useLocation();
  return createElement('output', { 'data-testid': 'location' }, location.pathname);
}

describe('Redirector', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    resetDemoStore();
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await act(async () => { await signOut(); });
    act(() => root.unmount());
    host.remove();
  });

  async function mount() {
    await act(async () => {
      root.render(createElement(MemoryRouter, { initialEntries: ['/'] },
        createElement(Routes, null,
          createElement(Route, { path: '/', element: createElement(Redirector) }),
          createElement(Route, { path: '/login', element: createElement('p', null, 'LOGIN') }),
          createElement(Route, { path: '/developer', element: createElement('p', null, 'DEVELOPER') }),
          createElement(Route, { path: '/dashboard', element: createElement('p', null, 'DASHBOARD') }),
        ),
        createElement(LocationProbe),
      ));
    });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
  }

  it('sends unauthenticated visitors to login', async () => {
    await mount();
    expect(host.textContent).toContain('LOGIN');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/login');
  });

  it('sends an authenticated resident with a profile to the dashboard', async () => {
    await act(async () => { loginAsOwner(); });
    await mount();
    expect(host.textContent).toContain('DASHBOARD');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/dashboard');
  });

  it('sends an authenticated account without a resident profile to login', async () => {
    await act(async () => { loginAsOwner(); });
    await act(async () => {
      await deleteDoc(doc(db, 'usuariosAcceso', DEMO_OWNER_UID));
      await deleteDoc(doc(db, 'vecinoIdentidades', 'vecino.portal2.1a@neighnet.com'));
    });
    await mount();
    expect(host.textContent).toContain('LOGIN');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/login');
  });

  it('routes a developer account directly to the developer console', async () => {
    const developer: DemoUser = {
      uid: 'developer-user', email: '  ZEROCode.DevOps@GMAIL.COM ', displayName: 'Developer',
      photoURL: null, emailVerified: true, getIdTokenResult: async () => ({ claims: {} }),
    };
    vi.spyOn(demoAuth, 'onAuthStateChanged').mockImplementation((_auth, callback) => {
      void callback(developer);
      return () => undefined;
    });
    await mount();
    expect(host.textContent).toContain('DEVELOPER');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/developer');
  });

  it('ignores an old profile lookup after auth changes, including a stale null result', async () => {
    let resolveOldLookup!: (profile: DemoDocSnapshot | null) => void;
    const oldLookup = new Promise<DemoDocSnapshot | null>((resolve) => { resolveOldLookup = resolve; });
    const lookup = vi.spyOn(residentProfiles, 'findResidentProfile')
      .mockImplementationOnce(() => oldLookup)
      .mockImplementationOnce((user) => getDoc<Record<string, unknown>>(doc(db, 'vecinos', user.uid)));
    await act(async () => { loginAsOwner(); });
    await mount();

    await act(async () => { loginAsAdmin(); });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
    expect(host.textContent).toContain('DASHBOARD');

    await act(async () => { resolveOldLookup(null); });
    expect(host.textContent).toContain('DASHBOARD');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/dashboard');
    lookup.mockRestore();
  });

  it('does not navigate or update after unmount while profile lookup is pending', async () => {
    let resolveLookup!: (profile: DemoDocSnapshot | null) => void;
    const pendingLookup = new Promise<DemoDocSnapshot | null>((resolve) => { resolveLookup = resolve; });
    const lookup = vi.spyOn(residentProfiles, 'findResidentProfile').mockImplementationOnce(() => pendingLookup);
    await act(async () => { loginAsOwner(); });
    await mount();
    expect(host.textContent).toContain('Cargando...');

    await act(async () => { root.unmount(); });
    await act(async () => { resolveLookup(null); });

    expect(host.textContent).toBe('');
    lookup.mockRestore();
  });

  it('fails closed if profile lookup rejects', async () => {
    const logger = await import('../../../utils/logger');
    vi.spyOn(logger.default, 'error').mockImplementation(() => undefined);
    vi.spyOn(residentProfiles, 'findResidentProfile').mockRejectedValueOnce(new Error('lookup unavailable'));
    await act(async () => { loginAsOwner(); });
    await mount();
    expect(host.textContent).toContain('LOGIN');
    expect(host.querySelector('[data-testid="location"]')?.textContent).toBe('/login');
  });
});
