import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { db, doc, getDoc, resetDemoStore, setDoc } from '../../demo/demoStore';
import { loginAsOwner, signOut } from '../../demo/demoAuth';
import type { VecinoData } from '../../types/domain';
import {
  approveMembershipRequest,
  deferMembershipRequest,
  generateCommunityAccessCode,
  membershipDocId,
  normalizeAccessCode,
  profileForMembership,
  submitMembershipRequest,
  subscribeMembershipRequests,
  subscribeMemberships,
  subscribeOwnMembershipNotices,
  switchActiveCommunity,
  verifyCommunityAccessCode,
  type MembershipRequest,
} from '../membershipService';

const UID = 'demo-uid-portal2-1a';
const COMMUNITY_ID = 'community-membership-test';
const COMMUNITY_NAME = 'Comunidad de Pruebas';
const ACCESS_CODE = 'ABCD2345';

function requestFixture(overrides: Partial<MembershipRequest> = {}): MembershipRequest {
  return {
    id: 'request-membership-1',
    uid: UID,
    email: 'resident@example.com',
    nombre: 'Ada Vecina',
    idComunidad: COMMUNITY_ID,
    nombreComunidad: COMMUNITY_NAME,
    rolSolicitado: 'propietario',
    viviendaSolicitada: { portal: '1', piso: '2', letra: 'a' },
    datosPersonales: { nombre: 'Ada', apellidos: 'Vecina', telefono: '600111222' },
    estado: 'pendiente',
    ...overrides,
  };
}

async function seedAccessCode(overrides: Record<string, unknown> = {}) {
  await setDoc(doc(db, 'codigosAccesoComunidad', ACCESS_CODE), {
    activo: true,
    idComunidad: COMMUNITY_ID,
    nombreComunidad: COMMUNITY_NAME,
    ...overrides,
  });
}

async function seedRequest(request = requestFixture(), requestData: Record<string, unknown> = {}) {
  const { id, uid, idComunidad } = request;
  await setDoc(doc(db, 'solicitudesInscripcion', id), {
    ...request,
    viviendaSolicitada: request.viviendaSolicitada,
    datosPersonales: request.datosPersonales,
    ...requestData,
  });
  await setDoc(doc(db, 'notificacionesInscripcion', idComunidad, 'solicitudes', id), {
    solicitudId: id, uid, idComunidad, estado: request.estado,
  });
  await setDoc(doc(db, 'usuariosAcceso', uid, 'inscripciones', id), {
    uid, idComunidad, solicitudId: id, estado: request.estado,
  });
}

beforeEach(async () => {
  resetDemoStore();
  await signOut();
});

afterEach(async () => {
  await signOut();
});

describe('community access codes and membership identifiers', () => {
  it('normalizes codes and rejects malformed, missing, or inactive codes', async () => {
    expect(normalizeAccessCode(' ab-cd 2345 ')).toBe(ACCESS_CODE.toLowerCase());
    await expect(verifyCommunityAccessCode('short')).rejects.toThrow('código de su comunidad');
    await expect(verifyCommunityAccessCode(ACCESS_CODE)).rejects.toThrow('código de su comunidad');
    await seedAccessCode({ activo: false });
    await expect(verifyCommunityAccessCode(ACCESS_CODE)).rejects.toThrow('código de su comunidad');
    await seedAccessCode({ activo: true, idComunidad: '' });
    await expect(verifyCommunityAccessCode(ACCESS_CODE)).rejects.toThrow('código de su comunidad');
  });

  it('verifies active codes and generates codes with the documented length and alphabet', async () => {
    await seedAccessCode();
    await expect(verifyCommunityAccessCode('AB-CD 2345')).resolves.toEqual({
      code: ACCESS_CODE, idComunidad: COMMUNITY_ID, nombreComunidad: COMMUNITY_NAME,
    });
    const generated = generateCommunityAccessCode();
    expect(generated).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  });

  it('uses stable identifiers for a user and community', () => {
    expect(membershipDocId(UID, COMMUNITY_ID)).toBe(`${UID}_${COMMUNITY_ID}`);
    expect(profileForMembership(UID, COMMUNITY_ID)).toBe(`${UID}__${COMMUNITY_ID}`);
  });
});

describe('membership request submission', () => {
  it('requires a signed-in verified email and rejects invalid access codes before writing', async () => {
    await expect(submitMembershipRequest({
      code: ACCESS_CODE, role: 'propietario', home: { portal: '1', piso: '2', letra: 'A' },
    })).rejects.toThrow('Verifica tu correo electrónico');
    loginAsOwner();
    await expect(submitMembershipRequest({
      code: 'invalid', role: 'propietario', home: { portal: '1', piso: '2', letra: 'A' },
    })).rejects.toThrow('código de su comunidad');
    expect((await getDoc(doc(db, 'solicitudesInscripcion', `${UID}_${COMMUNITY_ID}`))).exists()).toBe(false);
  });

  it('normalizes request fields and creates corresponding administration and owner notices', async () => {
    await seedAccessCode();
    const user = loginAsOwner();
    const result = await submitMembershipRequest({
      code: 'AB-CD 2345', role: 'inquilino',
      home: { portal: ' 1 ', piso: ' 2 ', letra: ' a ' },
      resident: { nombre: 'Ada', apellidos: 'Vecina', datosPersonales: { nombre: 'Ada', apellidos: 'Vecina', dni: 'X123', movil: '600111222' } } as VecinoData,
    });
    expect(result).toEqual({ id: `${user.uid}_${COMMUNITY_ID}`, communityId: COMMUNITY_ID, communityName: COMMUNITY_NAME });
    expect((await getDoc(doc(db, 'solicitudesInscripcion', result.id))).data()).toMatchObject({
      uid: user.uid, email: user.email, nombre: 'Ada Vecina', rolSolicitado: 'inquilino',
      viviendaSolicitada: { portal: '1', piso: '2', letra: 'A' },
      datosPersonales: { nombre: 'Ada', apellidos: 'Vecina', dni: 'X123', telefono: '600111222' },
      estado: 'pendiente', codigoAcceso: ACCESS_CODE, tieneAccesoPrevio: true,
    });
    expect((await getDoc(doc(db, 'notificacionesInscripcion', COMMUNITY_ID, 'solicitudes', result.id))).get('estado'))
      .toBe('pendiente');
    expect((await getDoc(doc(db, 'usuariosAcceso', user.uid, 'inscripciones', result.id))).data())
      .toMatchObject({ uid: user.uid, idComunidad: COMMUNITY_ID, estado: 'pendiente' });
  });

  it('rejects an already pending or accepted request without replacing it', async () => {
    await seedAccessCode();
    const user = loginAsOwner();
    const requestId = `${user.uid}_${COMMUNITY_ID}`;
    await setDoc(doc(db, 'solicitudesInscripcion', requestId), { estado: 'pendiente_acreditacion', email: 'kept@example.com' });
    await expect(submitMembershipRequest({
      code: ACCESS_CODE, role: 'propietario', home: { portal: '1', piso: '2', letra: 'A' },
    })).rejects.toThrow('Ya existe una solicitud pendiente');
    expect((await getDoc(doc(db, 'solicitudesInscripcion', requestId))).get('email')).toBe('kept@example.com');
    await setDoc(doc(db, 'solicitudesInscripcion', requestId), { estado: 'aceptada' }, { merge: true });
    await expect(submitMembershipRequest({
      code: ACCESS_CODE, role: 'propietario', home: { portal: '1', piso: '2', letra: 'A' },
    })).rejects.toThrow('Ya tienes una inscripción aprobada');
  });

  it('preserves a verified existing community membership when submitting a new request', async () => {
    await seedAccessCode();
    const user = loginAsOwner();
    await setDoc(doc(db, 'comunidades', 'old-community'), { nombre: 'Comunidad Anterior' });
    const resident = { id: 'old-profile', uid: user.uid, idComunidad: 'old-community', nombreComunidad: 'Anterior', rol: 'propietario' } as VecinoData;
    await submitMembershipRequest({
      code: ACCESS_CODE, role: 'inquilino', home: { portal: '2', piso: '3', letra: 'B' }, resident,
    });
    expect((await getDoc(doc(db, 'membresiasComunidad', membershipDocId(user.uid, 'old-community')))).data())
      .toMatchObject({ uid: user.uid, idFicha: 'old-profile', nombreComunidad: 'Comunidad Anterior', estado: 'aprobada' });
  });
});

describe('membership subscriptions and active community switching', () => {
  it('emits only approved memberships and stops emitting after unsubscribe', async () => {
    const user = loginAsOwner();
    const updates: unknown[][] = [];
    const stop = subscribeMemberships(user.uid, (items) => updates.push(items));
    expect(updates.at(-1)).toMatchObject([{ id: `${user.uid}_comunidad-demo-001`, estado: 'aprobada' }]);
    await setDoc(doc(db, 'membresiasComunidad', 'approved-membership'), {
      uid: user.uid, idComunidad: COMMUNITY_ID, idFicha: 'profile-a', estado: 'aprobada',
    });
    await setDoc(doc(db, 'membresiasComunidad', 'pending-membership'), {
      uid: user.uid, idComunidad: 'pending-community', idFicha: 'profile-b', estado: 'pendiente',
    });
    expect(updates.at(-1)).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: 'approved-membership', idComunidad: COMMUNITY_ID }),
    ]));
    expect(updates.at(-1)).not.toEqual(expect.arrayContaining([
      expect.objectContaining({ id: 'pending-membership' }),
    ]));
    const previousCount = updates.length;
    stop();
    await setDoc(doc(db, 'membresiasComunidad', 'another-membership'), {
      uid: user.uid, idComunidad: 'other-community', idFicha: 'profile-c', estado: 'aprobada',
    });
    expect(updates).toHaveLength(previousCount);
  });

  it('switches only to a verified approved membership and derives admin access from the profile', async () => {
    const user = loginAsOwner();
    const membership = { id: 'membership-a', uid: user.uid, idComunidad: COMMUNITY_ID, idFicha: 'profile-a', nombreComunidad: COMMUNITY_NAME, rol: 'administrador', estado: 'aprobada' as const };
    await setDoc(doc(db, 'membresiasComunidad', membership.id), membership);
    await setDoc(doc(db, 'vecinos', membership.idFicha), { uid: user.uid, idComunidad: COMMUNITY_ID, rol: 'administrador', cargo: 'Administrador' });
    await switchActiveCommunity(membership);
    expect((await getDoc(doc(db, 'usuariosAcceso', user.uid))).data()).toMatchObject({
      idFicha: 'profile-a', idComunidad: COMMUNITY_ID, activo: true, administrador: true,
    });

    await setDoc(doc(db, 'vecinos', membership.idFicha), { cargo: 'Vocal de la junta' }, { merge: true });
    await switchActiveCommunity(membership);
    expect((await getDoc(doc(db, 'usuariosAcceso', user.uid))).get('administrador')).toBe(false);
  });

  it('rejects another account, pending memberships, and mismatched profiles when switching', async () => {
    const user = loginAsOwner();
    const membership = { id: 'membership-b', uid: user.uid, idComunidad: COMMUNITY_ID, idFicha: 'profile-b', nombreComunidad: COMMUNITY_NAME, rol: 'propietario', estado: 'aprobada' as const };
    await expect(switchActiveCommunity({ ...membership, uid: 'someone-else' })).rejects.toThrow('cuenta correspondiente');
    await expect(switchActiveCommunity({ ...membership, estado: 'pendiente' as 'aprobada' })).rejects.toThrow('aún no está aprobada');
    await setDoc(doc(db, 'membresiasComunidad', membership.id), { ...membership, uid: 'someone-else' });
    await expect(switchActiveCommunity(membership)).rejects.toThrow('verificar tu inscripción');
    await setDoc(doc(db, 'membresiasComunidad', membership.id), membership);
    await setDoc(doc(db, 'vecinos', membership.idFicha), { uid: 'someone-else', idComunidad: COMMUNITY_ID });
    await expect(switchActiveCommunity(membership)).rejects.toThrow('ficha activa');
  });

  it('subscribes to request and own-notice collections and reflects local updates', async () => {
    const user = loginAsOwner();
    const requestUpdates: unknown[][] = [];
    const noticeUpdates: unknown[][] = [];
    const stopRequests = subscribeMembershipRequests(COMMUNITY_ID, (items) => requestUpdates.push(items));
    const stopNotices = subscribeOwnMembershipNotices(user.uid, (items) => noticeUpdates.push(items));
    expect(requestUpdates.at(-1)).toEqual([]);
    expect(noticeUpdates.at(-1)).toEqual([]);
    await setDoc(doc(db, 'solicitudesInscripcion', 'new-request'), { idComunidad: COMMUNITY_ID, uid: user.uid, estado: 'pendiente' });
    await setDoc(doc(db, 'usuariosAcceso', user.uid, 'inscripciones', 'new-notice'), { uid: user.uid, estado: 'pendiente' });
    expect(requestUpdates.at(-1)).toMatchObject([{ id: 'new-request', uid: user.uid }]);
    expect(noticeUpdates.at(-1)).toMatchObject([{ id: 'new-notice', uid: user.uid }]);
    stopRequests();
    stopNotices();
  });
});

describe('membership review and approval', () => {
  it('defers a request with a trimmed, capped note across all notice records', async () => {
    const user = loginAsOwner();
    const request = requestFixture();
    await seedRequest(request);
    await deferMembershipRequest(request, ` ${'nota'.repeat(100)} `);
    const expectedNote = 'nota'.repeat(75);
    expect((await getDoc(doc(db, 'solicitudesInscripcion', request.id))).data()).toMatchObject({
      estado: 'pendiente_acreditacion', acreditacionNota: expectedNote, revisadaPorUid: user.uid,
    });
    expect((await getDoc(doc(db, 'notificacionesInscripcion', COMMUNITY_ID, 'solicitudes', request.id))).get('estado'))
      .toBe('pendiente_acreditacion');
    expect((await getDoc(doc(db, 'usuariosAcceso', UID, 'inscripciones', request.id))).get('estado'))
      .toBe('pendiente_acreditacion');
  });

  it('rejects deferral when there is no signed-in user or community', async () => {
    const request = requestFixture();
    await expect(deferMembershipRequest(request, 'nota')).rejects.toThrow('confirmar la comunidad');
    loginAsOwner();
    await expect(deferMembershipRequest({ ...request, idComunidad: '' }, 'nota')).rejects.toThrow('confirmar la comunidad');
  });

  it('approves a new resident profile and creates linked access, identity, public, and membership records', async () => {
    const user = loginAsOwner();
    const request = requestFixture();
    await seedRequest(request, { email: ' RESIDENT@EXAMPLE.COM ' });
    await approveMembershipRequest(request, { idComunidad: COMMUNITY_ID } as VecinoData);
    const profileId = profileForMembership(user.uid, COMMUNITY_ID);
    expect((await getDoc(doc(db, 'vecinos', profileId))).data()).toMatchObject({
      uid: user.uid, email: 'resident@example.com', idComunidad: COMMUNITY_ID,
      rol: 'propietario', estado: 'confirmado', datosPersonales: { portal: '1', piso: '2', letra: 'a' },
    });
    expect((await getDoc(doc(db, 'usuariosAcceso', user.uid))).data()).toMatchObject({
      uid: user.uid, idFicha: profileId, idComunidad: COMMUNITY_ID, activo: true, administrador: false,
    });
    expect((await getDoc(doc(db, 'vecinoIdentidades', 'resident@example.com'))).data())
      .toMatchObject({ uid: user.uid, idFicha: profileId });
    expect((await getDoc(doc(db, 'vecinosPublicos', profileId))).data())
      .toMatchObject({ uid: user.uid, idFicha: profileId, idComunidad: COMMUNITY_ID, chatEnabled: true });
    expect((await getDoc(doc(db, 'membresiasComunidad', membershipDocId(user.uid, COMMUNITY_ID)))).get('estado'))
      .toBe('aprobada');
    expect((await getDoc(doc(db, 'solicitudesInscripcion', request.id))).get('estado')).toBe('aceptada');
  });

  it('updates a matching existing community profile and preserves an existing access record', async () => {
    const user = loginAsOwner();
    const request = requestFixture({ id: 'existing-profile-request', email: 'resident@example.com' });
    await seedRequest(request, { tieneAccesoPrevio: true });
    await setDoc(doc(db, 'vecinos', 'existing-resident-profile'), {
      uid: '', email: 'resident@example.com', idComunidad: COMMUNITY_ID, rol: 'inquilino', nombre: 'Old name',
    });
    await setDoc(doc(db, 'usuariosAcceso', user.uid), { uid: user.uid, customFlag: 'preserve', idFicha: 'old-profile' });
    await approveMembershipRequest(request, { idComunidad: COMMUNITY_ID } as VecinoData);
    expect((await getDoc(doc(db, 'vecinos', 'existing-resident-profile'))).data()).toMatchObject({
      uid: user.uid, estado: 'confirmado', rol: 'propietario', nombre: 'Old name',
    });
    expect((await getDoc(doc(db, 'usuariosAcceso', user.uid))).data())
      .toMatchObject({ customFlag: 'preserve', idFicha: 'old-profile' });
    expect((await getDoc(doc(db, 'membresiasComunidad', membershipDocId(user.uid, COMMUNITY_ID)))).get('idFicha'))
      .toBe('existing-resident-profile');
  });

  it('rejects approval by a different community or of a request no longer pending', async () => {
    loginAsOwner();
    const request = requestFixture();
    await seedRequest(request);
    await expect(approveMembershipRequest(request, { idComunidad: 'other-community' } as VecinoData))
      .rejects.toThrow('no pertenece a tu comunidad');
    await setDoc(doc(db, 'solicitudesInscripcion', request.id), { estado: 'aceptada' }, { merge: true });
    await expect(approveMembershipRequest(request, { idComunidad: COMMUNITY_ID } as VecinoData))
      .rejects.toThrow('ya no está pendiente');
  });
});
