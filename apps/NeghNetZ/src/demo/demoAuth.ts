import { DEMO_ADMIN_UID, DEMO_OWNER_UID } from './demoConstants';
import { collection, db, getDocs } from './demoStore';
import type { DemoRoleMode, DemoUnsubscribe, DemoUser } from './demoTypes';

const OWNER_USER: DemoUser = {
  uid: DEMO_OWNER_UID,
  email: 'vecino.portal2.1a@neighnet.com',
  displayName: 'Vecino Portal 2 1A',
  photoURL: null,
  emailVerified: true,
  getIdTokenResult: async () => ({ claims: { role: 'authenticated', demoRole: 'propietario' } }),
};

const ADMIN_USER: DemoUser = {
  uid: DEMO_ADMIN_UID,
  email: 'vecino.portal1.1a@neighnet.com',
  displayName: 'Vecino Portal 1 1A',
  photoURL: null,
  emailVerified: true,
  getIdTokenResult: async () => ({ claims: { role: 'authenticated', demoRole: 'presidente', admin: true } }),
};

let activeUser: DemoUser | null = null;
let activeRoleMode: DemoRoleMode | null = null;
const authEmitter = new EventTarget();

function notifyAuthChange(): void {
  authEmitter.dispatchEvent(new CustomEvent('auth-changed'));
}

export function getDemoUser(): DemoUser | null {
  return activeUser;
}

export function getDemoRoleMode(): DemoRoleMode | null {
  return activeRoleMode;
}

export const auth = {
  get currentUser(): DemoUser | null {
    return activeUser;
  },
};

export function onAuthStateChanged(_auth: unknown, callback: (user: DemoUser | null) => void): DemoUnsubscribe {
  callback(activeUser);
  const handler = () => callback(activeUser);
  authEmitter.addEventListener('auth-changed', handler);
  return () => authEmitter.removeEventListener('auth-changed', handler);
}

export function loginAsOwner(): DemoUser {
  activeRoleMode = 'propietario';
  activeUser = { ...OWNER_USER };
  notifyAuthChange();
  return activeUser;
}

export function loginAsAdmin(): DemoUser {
  activeRoleMode = 'admin';
  activeUser = { ...ADMIN_USER };
  notifyAuthChange();
  return activeUser;
}

/** Selects the seeded executive profile for route and role checks in the demo. */
export async function loginAsBoardExecutive(): Promise<DemoUser> {
  let residents: Awaited<ReturnType<typeof getDocs<Record<string, unknown>>>>;
  try {
    residents = await getDocs<Record<string, unknown>>(collection(db, 'vecinos'));
  } catch {
    return loginAsAdmin();
  }
  const candidates = residents.docs.filter((entry) => ['Presidente', 'Vicepresidente'].includes(String(entry.get('cargo'))));
  const resident = candidates.find((entry) => entry.data().activo === true);
  if (!resident) return loginAsAdmin();
  activeRoleMode = 'admin';
  activeUser = {
    uid: String(resident.get('uid') || resident.id),
    email: String(resident.get('email') || ''),
    displayName: [resident.get('nombre'), resident.get('apellidos')].filter(Boolean).join(' '),
    photoURL: null,
    emailVerified: true,
    getIdTokenResult: async () => ({ claims: { role: 'authenticated', demoRole: 'presidente', admin: true } }),
  };
  notifyAuthChange();
  return activeUser;
}

export function switchDemoRole(mode: DemoRoleMode): DemoUser {
  return mode === 'admin' ? loginAsAdmin() : loginAsOwner();
}

export async function signOut(_auth?: unknown): Promise<void> {
  activeUser = null;
  activeRoleMode = null;
  notifyAuthChange();
}
