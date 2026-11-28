import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  collection,
  db,
  doc,
  getDoc,
  getDocs,
  resetDemoStore,
  setDoc,
} from '../../demo/demoStore';
import { loginAsOwner, signOut } from '../../demo/demoAuth';
import type { NotificacionData } from '../../types/domain';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  isNotificationCategoryVisible,
  markAllNotificationsRead,
  markNotificationRead,
  notificationRoute,
  notifyAdministrators,
  notifyCommunityMembers,
  notifyMentionedResidents,
  notifyPostAuthor,
  notifyReservationOwner,
  subscribeNotificationPreferences,
  subscribeNotifications,
} from '../notificacionesService';
import { playMessageSound } from '../notificationSound';

vi.mock('../notificationSound', () => ({
  isMessageSoundEnabled: () => true,
  playMessageSound: vi.fn(),
}));

beforeEach(async () => {
  resetDemoStore();
  await signOut();
});

describe('notification service contracts with the local demo store', () => {
  it('applies default category preferences and always shows enrollment notices', () => {
    expect(DEFAULT_NOTIFICATION_PREFERENCES.mensajes).toBe(true);
    expect(isNotificationCategoryVisible('mensaje', { ...DEFAULT_NOTIFICATION_PREFERENCES, mensajes: false })).toBe(false);
    expect(isNotificationCategoryVisible('reserva', { ...DEFAULT_NOTIFICATION_PREFERENCES, reservas: false })).toBe(false);
    expect(isNotificationCategoryVisible('reunion', { ...DEFAULT_NOTIFICATION_PREFERENCES, reuniones: false })).toBe(false);
    expect(isNotificationCategoryVisible('comunidad', { ...DEFAULT_NOTIFICATION_PREFERENCES, comunidad: false })).toBe(false);
    expect(isNotificationCategoryVisible('inscripcion', { ...DEFAULT_NOTIFICATION_PREFERENCES, comunidad: false })).toBe(true);
    expect(notificationRoute({ enlace: '/admin/usuarios' } as NotificacionData)).toBe('/admin/usuarios');
    for (const enlace of [
      'https://example.invalid',
      '//example.invalid',
      '/\\\\example.invalid',
      '/admin-evil',
      '/dashboard-evil',
      '/dashboard/comunidad?next=https://example.invalid',
      '/unknown-route',
    ]) {
      expect(notificationRoute({ enlace } as NotificacionData)).toBe('/dashboard');
    }
  });

  it('notifies only active residents in the selected community and can exclude the actor', async () => {
    await setDoc(doc(db, 'vecinosPublicos', 'resident-a'), { uid: 'resident-a', idComunidad: 'community-a', activo: true });
    await setDoc(doc(db, 'vecinosPublicos', 'resident-b'), { uid: 'resident-b', idComunidad: 'community-a', activo: true });
    await setDoc(doc(db, 'vecinosPublicos', 'resident-c'), { uid: 'resident-c', idComunidad: 'community-a', activo: false });
    await setDoc(doc(db, 'vecinosPublicos', 'resident-d'), { uid: 'resident-d', idComunidad: 'community-b', activo: true });
    const existingIds = new Set((await getDocs(collection(db, 'notificaciones'))).docs.map((entry) => entry.id));

    await notifyCommunityMembers({
      communityId: 'community-a',
      actorUid: 'resident-a',
      actorName: 'Ana',
      type: 'comunidad',
      title: 'Nueva publicación',
      description: 'Aviso de prueba',
      route: '/dashboard/comunidad',
      sourceId: 'post/123',
      excludeActor: true,
    });

    const recipient = await getDoc(doc(db, 'notificaciones', 'comunidad_post_123_resident-b'));
    expect(recipient.exists()).toBe(true);
    expect(recipient.data()).toMatchObject({
      destinatarioUid: 'resident-b',
      idComunidad: 'community-a',
      tipo: 'comunidad',
      titulo: 'Nueva publicación',
      leida: false,
      enlace: '/dashboard/comunidad',
    });
    const afterNotify = await getDocs(collection(db, 'notificaciones'));
    expect(afterNotify.docs.filter((entry) => !existingIds.has(entry.id)).map((entry) => entry.id)).toEqual([
      'comunidad_post_123_resident-b',
    ]);
    expect((await getDoc(doc(db, 'notificaciones', 'comunidad_post_123_resident-a'))).exists()).toBe(false);
  });

  it('does not notify a reservation owner about their own action and upserts other owners', async () => {
    const ownInput = {
      communityId: 'community-a', actorUid: 'resident-a', recipientUid: 'resident-a',
      reservationId: 'reservation-1', title: 'Reserva actualizada', description: 'Cambio',
    };
    const beforeCount = (await getDocs(collection(db, 'notificaciones'))).size;
    await notifyReservationOwner(ownInput);
    expect((await getDocs(collection(db, 'notificaciones'))).size).toBe(beforeCount);

    await notifyReservationOwner({ ...ownInput, recipientUid: 'resident-b' });
    await notifyReservationOwner({ ...ownInput, recipientUid: 'resident-b', description: 'Cambio confirmado' });
    const saved = await getDoc(doc(db, 'notificaciones', 'reserva_reservation-1_resident-b'));
    expect(saved.data()).toMatchObject({ destinatarioUid: 'resident-b', leida: false, descripcion: 'Cambio confirmado' });
    expect((await getDocs(collection(db, 'notificaciones'))).size).toBe(beforeCount + 1);
  });

  it('requires a local signed-in user before marking a notice read', async () => {
    await setDoc(doc(db, 'notificaciones', 'notice-1'), { leida: false });
    await expect(markNotificationRead('notice-1')).rejects.toThrow('Inicia sesión');
    expect((await getDoc(doc(db, 'notificaciones', 'notice-1'))).get('leida')).toBe(false);

    loginAsOwner();
    await markNotificationRead('notice-1');
    expect((await getDoc(doc(db, 'notificaciones', 'notice-1'))).get('leida')).toBe(true);
  });

  it('sends reservation notices only to active administrators other than the actor', async () => {
    await setDoc(doc(db, 'vecinosPublicos', 'admin-a'), { uid: 'admin-a', idComunidad: 'community-admin', activo: true, rol: 'ADMINISTRADOR' });
    await setDoc(doc(db, 'vecinosPublicos', 'admin-spaced'), { uid: 'admin-spaced', idComunidad: 'community-admin', activo: true, rol: ' Administrador ' });
    await setDoc(doc(db, 'vecinosPublicos', 'admin-actor'), { uid: 'admin-actor', idComunidad: 'community-admin', activo: true, rol: 'administrador' });
    await setDoc(doc(db, 'vecinosPublicos', 'resident'), { uid: 'resident', idComunidad: 'community-admin', activo: true, rol: 'propietario' });
    await setDoc(doc(db, 'vecinosPublicos', 'inactive-admin'), { uid: 'inactive-admin', idComunidad: 'community-admin', activo: false, rol: 'administrador' });
    const existingIds = new Set((await getDocs(collection(db, 'notificaciones'))).docs.map((entry) => entry.id));

    await notifyAdministrators({
      communityId: 'community-admin', actorUid: 'admin-actor', title: 'Reserva pendiente',
      description: 'Requiere confirmación', route: '/admin/reservas', sourceId: 'res-2',
    });

    const after = await getDocs(collection(db, 'notificaciones'));
    const createdIds = after.docs.filter((entry) => !existingIds.has(entry.id)).map((entry) => entry.id);
    expect(createdIds).toEqual(['reserva_res-2_admin-a', 'reserva_res-2_admin-spaced']);
    expect((await getDoc(doc(db, 'notificaciones', createdIds[0]))).data()).toMatchObject({
      destinatarioUid: 'admin-a', tipo: 'reserva', leida: false, enlace: '/admin/reservas',
    });
  });

  it('notifies post authors and mentioned residents while excluding self and empty IDs', async () => {
    await notifyPostAuthor({
      communityId: 'community-a', actorUid: 'commenter', actorName: 'Ana', postId: 'post-9',
      postAuthorUid: 'author', activityId: 'comment-1', activityType: 'comentario', description: 'Gracias',
    });
    await notifyPostAuthor({
      communityId: 'community-a', actorUid: 'author', actorName: 'Ana', postId: 'post-9',
      postAuthorUid: 'author', activityId: 'self-comment', activityType: 'reaccion', description: 'Self',
    });
    const beforeMentions = new Set((await getDocs(collection(db, 'notificaciones'))).docs.map((entry) => entry.id));
    await notifyMentionedResidents({
      communityId: 'community-a', actorUid: 'author', actorName: 'Ana', postId: 'post-9',
      mentionedUids: ['author', '', 'resident-b', 'resident-c'], postPreview: 'x'.repeat(240),
    });

    const authorNotice = await getDoc(doc(db, 'notificaciones', 'comunidad_comentario_comment-1_author'));
    expect(authorNotice.data()).toMatchObject({
      titulo: 'Ana comentó tu publicación', actividadTipo: 'comentario', sourceId: 'post-9',
    });
    const afterMentions = await getDocs(collection(db, 'notificaciones'));
    const mentionDocs = afterMentions.docs.filter((entry) => !beforeMentions.has(entry.id));
    expect(mentionDocs.map((entry) => entry.id).sort()).toEqual([
      'comunidad_mencion_post-9_resident-b', 'comunidad_mencion_post-9_resident-c',
    ]);
    expect(mentionDocs.every((entry) => String(entry.get('descripcion')).length === 180)).toBe(true);
  });

  it('merges preference defaults and resets preferences for another community', async () => {
    const seen: unknown[] = [];
    const stop = subscribeNotificationPreferences('resident-pref', 'community-pref', (value) => seen.push(value));
    expect(seen[0]).toEqual(DEFAULT_NOTIFICATION_PREFERENCES);

    await setDoc(doc(db, 'preferenciasNotificaciones', 'resident-pref'), {
      idComunidad: 'community-pref', preferencias: { mensajes: false },
    });
    expect(seen[1]).toEqual({ ...DEFAULT_NOTIFICATION_PREFERENCES, mensajes: false });

    await setDoc(doc(db, 'preferenciasNotificaciones', 'resident-pref'), {
      idComunidad: 'another-community', preferencias: { reservas: false },
    });
    expect(seen[2]).toEqual(DEFAULT_NOTIFICATION_PREFERENCES);
    stop();
  });

  it('plays sound only for incoming post-baseline notifications, and batches read updates', async () => {
    const received: NotificacionData[][] = [];
    const stop = subscribeNotifications('notice-recipient', 'community-notice', (items) => received.push(items));
    expect(received[0]).toEqual([]);
    expect(playMessageSound).not.toHaveBeenCalled();

    await setDoc(doc(db, 'notificaciones', 'incoming-1'), {
      destinatarioUid: 'notice-recipient', idComunidad: 'community-notice', creadaEn: new Date(2026, 0, 2),
      creadaPorUid: 'other-resident', leida: false, tipo: 'mensaje',
    });
    expect(received.at(-1)?.map((item) => item.id)).toEqual(['incoming-1']);
    expect(playMessageSound).toHaveBeenCalledOnce();

    await setDoc(doc(db, 'notificaciones', 'outgoing-1'), {
      destinatarioUid: 'notice-recipient', idComunidad: 'community-notice', creadaEn: new Date(2026, 0, 1),
      creadaPorUid: 'notice-recipient', leida: false, tipo: 'mensaje',
    });
    expect(playMessageSound).toHaveBeenCalledOnce();
    stop();

    const unread = await Promise.all(Array.from({ length: 451 }, async (_, index) => {
      const id = `batch-notice-${index}`;
      await setDoc(doc(db, 'notificaciones', id), { leida: false });
      return { id, leida: false } as NotificacionData;
    }));
    await markAllNotificationsRead(unread);
    const stillUnread = await Promise.all(unread.map(({ id }) => getDoc(doc(db, 'notificaciones', id))));
    expect(stillUnread.every((snapshot) => snapshot.get('leida') === true)).toBe(true);
  });
});
