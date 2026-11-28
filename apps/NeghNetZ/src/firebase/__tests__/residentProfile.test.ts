import { beforeEach, describe, expect, it } from 'vitest';
import { db, doc, getDoc, resetDemoStore, setDoc } from '../../demo/demoStore';
import { findResidentProfile } from '../residentProfile';

beforeEach(() => resetDemoStore());

describe('findResidentProfile account-link security', () => {
  it('returns only a profile whose existing access mapping and UID agree', async () => {
    await setDoc(doc(db, 'vecinos', 'owned-profile'), { uid: 'resident-uid', email: 'resident@example.com' });
    await setDoc(doc(db, 'usuariosAcceso', 'resident-uid'), { uid: 'resident-uid', idFicha: 'owned-profile' });

    const profile = await findResidentProfile({ uid: 'resident-uid', email: '', emailVerified: false });

    expect(profile?.id).toBe('owned-profile');
    expect((await getDoc(doc(db, 'vecinos', 'owned-profile'))).get('uid')).toBe('resident-uid');
  });

  it('fails closed when an existing access mapping points to another UID', async () => {
    const email = 'shared-email@example.com';
    await setDoc(doc(db, 'vecinos', 'victim-profile'), { uid: 'victim-uid', email });
    await setDoc(doc(db, 'vecinoIdentidades', email), { correo: email, idFicha: 'victim-profile', uid: 'victim-uid' });
    await setDoc(doc(db, 'usuariosAcceso', 'attacker-uid'), { uid: 'attacker-uid', idFicha: 'victim-profile' });

    await expect(findResidentProfile({ uid: 'attacker-uid', email, emailVerified: true })).rejects.toThrow(
      'La ficha vinculada no coincide con tu cuenta.',
    );
    expect((await getDoc(doc(db, 'vecinos', 'victim-profile'))).get('uid')).toBe('victim-uid');
    expect((await getDoc(doc(db, 'usuariosAcceso', 'attacker-uid'))).get('idFicha')).toBe('victim-profile');
  });

  it('does not claim an email-matched profile before email verification', async () => {
    const email = 'pending@example.com';
    await setDoc(doc(db, 'vecinos', 'pending-profile'), { uid: '', email, estado: 'pendiente' });
    await setDoc(doc(db, 'vecinoIdentidades', email), { correo: email, idFicha: 'pending-profile' });

    await expect(findResidentProfile({ uid: 'unverified-uid', email, emailVerified: false })).rejects.toThrow(
      'Verifica tu correo electrónico',
    );
    expect((await getDoc(doc(db, 'vecinos', 'pending-profile'))).get('uid')).toBe('');
    expect((await getDoc(doc(db, 'usuariosAcceso', 'unverified-uid'))).exists()).toBe(false);
  });

  it('rejects ambiguous identity mappings without changing either record', async () => {
    const email = 'ambiguous@example.com';
    await setDoc(doc(db, 'vecinoIdentidades', email), { correo: email, idFicha: 'first-profile', ambigua: true });
    await expect(findResidentProfile({ uid: 'new-uid', email, emailVerified: true })).rejects.toThrow(
      'asociado a más de una ficha vecinal',
    );
    expect((await getDoc(doc(db, 'vecinoIdentidades', email))).get('idFicha')).toBe('first-profile');
    expect((await getDoc(doc(db, 'usuariosAcceso', 'new-uid'))).exists()).toBe(false);
  });

  it('does not use an email identity whose normalized email does not match', async () => {
    await setDoc(doc(db, 'vecinoIdentidades', 'claimed@example.com'), {
      correo: 'different@example.com', idFicha: 'foreign-profile',
    });

    const profile = await findResidentProfile({ uid: 'claimant-uid', email: 'claimed@example.com', emailVerified: true });

    expect(profile).toBeNull();
    expect((await getDoc(doc(db, 'usuariosAcceso', 'claimant-uid'))).exists()).toBe(false);
  });

  it('claims only the verified matching profile and creates consistent access records', async () => {
    const email = 'resident@example.com';
    await setDoc(doc(db, 'vecinos', 'resident-profile'), {
      uid: '', email: ' Resident@Example.com ', estado: 'activo', rol: 'administrador', cargo: 'Administrador',
      idComunidad: 'community-a', nombre: 'Ada',
    });
    await setDoc(doc(db, 'vecinoIdentidades', email), { correo: email, idFicha: 'resident-profile' });
    await setDoc(doc(db, 'vecinosPublicos', 'resident-profile'), {
      uid: '', idComunidad: 'community-a', chatEnabled: false,
    });

    const profile = await findResidentProfile({ uid: 'verified-uid', email: '  RESIDENT@example.com ', emailVerified: true });

    expect(profile?.get('uid')).toBe('verified-uid');
    expect((await getDoc(doc(db, 'usuariosAcceso', 'verified-uid'))).data()).toMatchObject({
      uid: 'verified-uid', idFicha: 'resident-profile', idComunidad: 'community-a', activo: true, administrador: true,
    });
    expect((await getDoc(doc(db, 'vecinoIdentidades', email))).data()).toMatchObject({ uid: 'verified-uid' });
    expect((await getDoc(doc(db, 'vecinosPublicos', 'resident-profile'))).data()).toMatchObject({
      uid: 'verified-uid', chatEnabled: true,
    });
  });

  it('rejects a verified identity when its profile email differs, without claiming records', async () => {
    const email = 'attacker@example.com';
    await setDoc(doc(db, 'vecinos', 'other-profile'), { uid: '', email: 'owner@example.com' });
    await setDoc(doc(db, 'vecinoIdentidades', email), { correo: email, idFicha: 'other-profile' });

    await expect(findResidentProfile({ uid: 'attacker-uid', email, emailVerified: true })).rejects.toThrow(
      'no coincide con el correo guardado en la ficha',
    );
    expect((await getDoc(doc(db, 'vecinos', 'other-profile'))).get('uid')).toBe('');
    expect((await getDoc(doc(db, 'usuariosAcceso', 'attacker-uid'))).exists()).toBe(false);
  });

  it('disables public messaging for an already linked inactive profile', async () => {
    const email = 'inactive@example.com';
    await setDoc(doc(db, 'vecinos', 'inactive-profile'), {
      uid: 'resident-uid', email, estado: 'pendiente', idComunidad: 'community-a',
    });
    await setDoc(doc(db, 'usuariosAcceso', 'resident-uid'), { uid: 'resident-uid', idFicha: 'inactive-profile' });
    await setDoc(doc(db, 'vecinoIdentidades', email), { correo: email, idFicha: 'inactive-profile' });
    await setDoc(doc(db, 'vecinosPublicos', 'inactive-profile'), {
      uid: 'resident-uid', idComunidad: 'community-a', chatEnabled: true,
    });

    const profile = await findResidentProfile({ uid: 'resident-uid', email, emailVerified: true });

    expect(profile?.id).toBe('inactive-profile');
    expect((await getDoc(doc(db, 'vecinosPublicos', 'inactive-profile'))).get('chatEnabled')).toBe(false);
  });
});
