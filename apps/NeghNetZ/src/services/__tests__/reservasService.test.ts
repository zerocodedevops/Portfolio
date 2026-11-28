import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { collection, db, doc, getDoc, getDocs, resetDemoStore, setDoc } from '../../demo/demoStore';
import type { ZonaComun } from '../../types/domain';
import {
  asDate,
  buildReservationSlots,
  cancelReservation,
  confirmReservationPayment,
  createReservation,
  dateKey,
  getZonePriceCents,
  loadDailyOccupancies,
  occupancyId,
  setReservationSlotBlock,
  type ReservationSlot,
} from '../reservasService';

const COMMUNITY_ID = 'community-reservations-test';
const ZONE_ID = 'pool-reservations-test';
const UID = 'resident-reservations-test';
const HOUSEHOLD_ID = 'home-reservations-test';
const RESERVATION_DATE = new Date(2030, 0, 15);

function makeZone(overrides: Partial<ZonaComun> = {}): ZonaComun {
  return {
    id: ZONE_ID,
    idComunidad: COMMUNITY_ID,
    nombre: 'Piscina comunitaria',
    capacidadMaxima: 8,
    maxPersonasPorReserva: 4,
    reservaHabilitada: true,
    activa: true,
    modoDisponibilidad: 'exclusiva',
    precioCentimos: 0,
    duracionesReservaMinutos: [60],
    pasoReservaMinutos: 30,
    horarioSemanal: {
      [String(RESERVATION_DATE.getDay())]: [{ inicio: '09:00', fin: '11:00' }],
    },
    ...overrides,
  };
}

function firstSlot(zone = makeZone(), duration = 60): ReservationSlot {
  const [slot] = buildReservationSlots(zone, RESERVATION_DATE, duration, []);
  if (!slot) throw new Error('Fixture error: expected an available reservation slot');
  return slot;
}

async function seedProfile() {
  await setDoc(doc(db, 'vecinos', UID), { idComunidad: COMMUNITY_ID, idVivienda: HOUSEHOLD_ID });
}

async function seedZone(zone: ZonaComun) {
  await setDoc(doc(db, 'zonasComunes', zone.id), zone as unknown as Record<string, unknown>);
}

async function readReservation(id: string) {
  return getDoc(doc(db, 'reservas', id));
}

async function reservationsForTestResident() {
  const snapshot = await getDocs(collection(db, 'reservas'));
  return snapshot.docs.filter((entry) => entry.get('idVecino') === UID);
}

function seedReservation(id: string, slot: ReservationSlot, patch: Record<string, unknown> = {}) {
  return setDoc(doc(db, 'reservas', id), {
    idVecino: UID,
    idComunidad: COMMUNITY_ID,
    idZonaComun: ZONE_ID,
    viviendaId: HOUSEHOLD_ID,
    fechaInicio: slot.inicio,
    fechaFin: slot.fin,
    fechaDia: dateKey(slot.inicio),
    slotIds: slot.idsOcupacion,
    numeroPersonas: 2,
    duracionMinutos: slot.duracionMinutos,
    horasCancelacionMinima: 0,
    estado: 'confirmada',
    ...patch,
  });
}

async function seedReservationLocks(id: string, slot: ReservationSlot, people = 2) {
  for (const [index, occupancyIdValue] of slot.idsOcupacion.entries()) {
    await setDoc(doc(db, 'ocupacionesReservas', occupancyIdValue), {
      idComunidad: COMMUNITY_ID,
      idZonaComun: ZONE_ID,
      fechaDia: dateKey(slot.inicio),
      inicioFranja: new Date(slot.inicio.getTime() + index * 30 * 60_000),
      personasOcupadas: people,
      reservas: { [id]: { uid: UID, personas: people } },
    });
  }
  await setDoc(doc(db, 'limitesReservas', `${HOUSEHOLD_ID}_${ZONE_ID}_${dateKey(slot.inicio)}`), {
    minutosReservados: slot.duracionMinutos,
    personasReservadas: people,
    reservas: { [id]: slot.duracionMinutos },
    personasPorReserva: { [id]: people },
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2030, 0, 1, 8));
  resetDemoStore();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('reservation date and pricing helpers', () => {
  it('converts supported date values and rejects missing or invalid values', () => {
    const date = new Date(2030, 0, 15, 9);
    expect(asDate(date)).toBe(date);
    expect(asDate({ toDate: () => date })).toEqual(date);
    expect(asDate('2030-01-15T09:00:00.000Z')).toBeInstanceOf(Date);
    expect(asDate('not-a-date')).toBeNull();
    expect(asDate(null)).toBeNull();
  });

  it('formats local day and occupancy identifiers consistently', () => {
    const start = new Date(2030, 0, 15, 9, 30);
    expect(dateKey(start)).toBe('20300115');
    expect(occupancyId(ZONE_ID, start, start)).toBe(`${ZONE_ID}_20300115_0930`);
  });

  it('prefers nonnegative integer cent prices and safely converts legacy hourly prices', () => {
    expect(getZonePriceCents(makeZone({ precioCentimos: 275, costePorHora: 9 }))).toBe(275);
    expect(getZonePriceCents(makeZone({ precioCentimos: -1, costePorHora: 3.25 }))).toBe(325);
    expect(getZonePriceCents(makeZone({ costePorHora: -2 }))).toBe(0);
  });
});

describe('buildReservationSlots', () => {
  it('returns no slots when booking is disabled or duration is invalid or unconfigured', () => {
    expect(buildReservationSlots(makeZone({ reservaHabilitada: false }), RESERVATION_DATE, 60, [])).toEqual([]);
    expect(buildReservationSlots(makeZone({ modoDisponibilidad: 'sin_reserva' }), RESERVATION_DATE, 60, [])).toEqual([]);
    expect(buildReservationSlots(makeZone(), RESERVATION_DATE, 45, [])).toEqual([]);
    expect(buildReservationSlots(makeZone(), RESERVATION_DATE, 120, [])).toEqual([]);
  });

  it('creates future half-hour-aligned slots and omits past slots', () => {
    const zone = makeZone({ duracionesReservaMinutos: undefined, pasoReservaMinutos: 60 });
    const slots = buildReservationSlots(zone, RESERVATION_DATE, 60, []);
    expect(slots.map(({ inicio }) => `${inicio.getHours()}:${String(inicio.getMinutes()).padStart(2, '0')}`))
      .toEqual(['9:00', '10:00']);
    expect(slots.every((slot) => slot.disponible && slot.idsOcupacion.length === 2)).toBe(true);
  });

  it('marks occupied, blocked, and capacity-limited slots unavailable with reasons', () => {
    const zone = makeZone({ modoDisponibilidad: 'aforo', capacidadMaxima: 4 });
    const slot = firstSlot(zone);
    const [firstId] = slot.idsOcupacion;
    const full = buildReservationSlots(zone, RESERVATION_DATE, 60, [{
      id: firstId, idComunidad: COMMUNITY_ID, idZonaComun: ZONE_ID, fechaDia: dateKey(slot.inicio),
      inicioFranja: slot.inicio, personasOcupadas: 4,
    }], 2)[0];
    expect(full.disponible).toBe(false);
    expect(full.personasDisponibles).toBe(0);
    expect(full.motivo).toBe('Aforo completo');

    const blocked = buildReservationSlots(zone, RESERVATION_DATE, 60, [{
      id: firstId, idComunidad: COMMUNITY_ID, idZonaComun: ZONE_ID, fechaDia: dateKey(slot.inicio),
      inicioFranja: slot.inicio, bloqueada: true, motivoBloqueo: 'Mantenimiento',
    }])[0];
    expect(blocked.disponible).toBe(false);
    expect(blocked.motivo).toBe('Mantenimiento');
  });

  it('derives legacy occupancy from reservation maps and enforces requested people', () => {
    const zone = makeZone({ modoDisponibilidad: 'aforo', capacidadMaxima: 5 });
    const slot = firstSlot(zone);
    const available = buildReservationSlots(zone, RESERVATION_DATE, 60, [{
      id: slot.idsOcupacion[0], idComunidad: COMMUNITY_ID, idZonaComun: ZONE_ID,
      fechaDia: dateKey(slot.inicio), inicioFranja: slot.inicio,
      reservas: { old: { uid: 'old-resident', personas: 3 } },
    }], 2)[0];
    expect(available.disponible).toBe(true);
    expect(available.personasDisponibles).toBe(2);
  });
});

describe('createReservation', () => {
  it('creates a free confirmed reservation and canonical occupancy/quota records', async () => {
    const zone = makeZone();
    await seedProfile();
    await seedZone(zone);
    const slot = { ...firstSlot(zone), idsOcupacion: ['forged-client-lock'] };

    const result = await createReservation({
      db, uid: UID, householdId: HOUSEHOLD_ID, communityId: COMMUNITY_ID,
      requesterName: 'Ada Vecina', zone, slot, people: 2,
    });

    expect(result).toMatchObject({ costCents: 0, status: 'confirmada' });
    const saved = await readReservation(result.id);
    expect(saved.data()).toMatchObject({
      idVecino: UID, viviendaId: HOUSEHOLD_ID, estado: 'confirmada', metodoPago: 'no_aplica',
      slotIds: firstSlot(zone).idsOcupacion, numeroPersonas: 2,
    });
    expect((await getDoc(doc(db, 'ocupacionesReservas', 'forged-client-lock'))).exists()).toBe(false);
    const occupancy = await getDoc(doc(db, 'ocupacionesReservas', firstSlot(zone).idsOcupacion[0]));
    expect(occupancy.data()).toMatchObject({ personasOcupadas: 2, reservas: { [result.id]: { uid: UID, personas: 2 } } });
    expect((await getDoc(doc(db, 'limitesReservas', `${HOUSEHOLD_ID}_${ZONE_ID}_${dateKey(slot.inicio)}`))).data())
      .toMatchObject({ minutosReservados: 60, personasReservadas: 2 });
  });

  it('stores a paid request as simulated and pending manager confirmation', async () => {
    const zone = makeZone({ precioCentimos: 250, duracionesReservaMinutos: [60] });
    await seedProfile();
    await seedZone(zone);
    const result = await createReservation({
      db, uid: UID, householdId: HOUSEHOLD_ID, communityId: COMMUNITY_ID,
      requesterName: 'Ada Vecina', zone, slot: firstSlot(zone), people: 1, paymentMethod: 'bizum',
    });
    expect(result).toMatchObject({ costCents: 250, status: 'pendiente_confirmacion' });
    expect((await readReservation(result.id)).data()).toMatchObject({
      metodoPago: 'bizum', pagoSimulado: true, estadoPago: 'simulado_pendiente_validacion',
    });
  });

  it('fails closed for a profile, community, or household mismatch', async () => {
    const zone = makeZone();
    await seedProfile();
    await seedZone(zone);
    await expect(createReservation({
      db, uid: UID, householdId: 'other-home', communityId: COMMUNITY_ID,
      requesterName: 'Ada', zone, slot: firstSlot(zone), people: 1,
    })).rejects.toThrow('verificar la vivienda');
    expect(await reservationsForTestResident()).toHaveLength(0);
  });

  it('rejects missing payment method and attendee counts outside configured bounds', async () => {
    const zone = makeZone({ precioCentimos: 500 });
    await seedProfile();
    await seedZone(zone);
    const input = { db, uid: UID, householdId: HOUSEHOLD_ID, communityId: COMMUNITY_ID, requesterName: 'Ada', zone, slot: firstSlot(zone), people: 1 };
    await expect(createReservation(input)).rejects.toThrow('método de pago');
    await expect(createReservation({ ...input, paymentMethod: 'efectivo', people: 5 }))
      .rejects.toThrow('número de asistentes');
    expect(await reservationsForTestResident()).toHaveLength(0);
  });

  it('rejects a disabled zone and a slot outside its current opening hours', async () => {
    const zone = makeZone();
    await seedProfile();
    await seedZone({ ...zone, reservaHabilitada: false });
    const input = { db, uid: UID, householdId: HOUSEHOLD_ID, communityId: COMMUNITY_ID, requesterName: 'Ada', zone, slot: firstSlot(zone), people: 1 };
    await expect(createReservation(input)).rejects.toThrow('ya no admite reservas');
    await seedZone(zone);
    const outside = { ...firstSlot(zone), inicio: new Date(2030, 0, 15, 7), fin: new Date(2030, 0, 15, 8) };
    await expect(createReservation({ ...input, slot: outside })).rejects.toThrow('fuera del horario');
    expect(await reservationsForTestResident()).toHaveLength(0);
  });

  it('rejects daily quota and slot occupancy conflicts without writes', async () => {
    const zone = makeZone({ limiteDiarioMinutos: 60, limiteDiarioPersonas: 2 });
    await seedProfile();
    await seedZone(zone);
    const slot = firstSlot(zone);
    const input = { db, uid: UID, householdId: HOUSEHOLD_ID, communityId: COMMUNITY_ID, requesterName: 'Ada', zone, slot, people: 1 };
    const quotaId = `${HOUSEHOLD_ID}_${ZONE_ID}_${dateKey(slot.inicio)}`;
    await setDoc(doc(db, 'limitesReservas', quotaId), { minutosReservados: 30, personasReservadas: 0 });
    await expect(createReservation(input)).rejects.toThrow('límite diario de tiempo');
    await setDoc(doc(db, 'limitesReservas', quotaId), { minutosReservados: 0, personasReservadas: 2 });
    await expect(createReservation(input)).rejects.toThrow('pases al día');
    await setDoc(doc(db, 'limitesReservas', quotaId), { minutosReservados: 0, personasReservadas: 0 });
    await setDoc(doc(db, 'ocupacionesReservas', slot.idsOcupacion[0]), { bloqueada: true });
    await expect(createReservation(input)).rejects.toThrow('bloquearse por mantenimiento');
    expect(await reservationsForTestResident()).toHaveLength(0);
  });
});

describe('reservation lifecycle and occupancy management', () => {
  it('cancels an owner reservation and releases every occupancy and daily quota lock', async () => {
    const slot = firstSlot();
    await seedReservation('reservation-cancel', slot);
    await seedReservationLocks('reservation-cancel', slot);

    await cancelReservation(db, 'reservation-cancel', UID, false);

    expect((await readReservation('reservation-cancel')).get('estado')).toBe('cancelada');
    for (const id of slot.idsOcupacion) {
      expect((await getDoc(doc(db, 'ocupacionesReservas', id))).data())
        .toMatchObject({ personasOcupadas: 0, reservas: {} });
    }
    expect((await getDoc(doc(db, 'limitesReservas', `${HOUSEHOLD_ID}_${ZONE_ID}_${dateKey(slot.inicio)}`))).data())
      .toMatchObject({ minutosReservados: 0, personasReservadas: 0, reservas: {}, personasPorReserva: {} });
  });

  it('rejects unauthorized, too-late, and already-cancelled reservations without changing state', async () => {
    const slot = firstSlot();
    await seedReservation('reservation-owned', slot, { idVecino: 'another-resident' });
    await expect(cancelReservation(db, 'reservation-owned', UID, false)).rejects.toThrow('No puedes cancelar');
    await seedReservation('reservation-late', slot, { fechaInicio: new Date(2030, 0, 1, 9), horasCancelacionMinima: 24 });
    await expect(cancelReservation(db, 'reservation-late', UID, false)).rejects.toThrow('poca antelación');
    await seedReservation('reservation-done', slot, { estado: 'cancelada' });
    await expect(cancelReservation(db, 'reservation-done', UID, true)).rejects.toThrow('ya no se puede cancelar');
    expect((await readReservation('reservation-owned')).get('estado')).toBe('confirmada');
  });

  it('confirms payment without releasing occupancy and rejects it while releasing locks', async () => {
    const confirmedSlot = firstSlot();
    await seedReservation('payment-approve', confirmedSlot, { estado: 'pendiente_confirmacion' });
    await seedReservationLocks('payment-approve', confirmedSlot);
    await confirmReservationPayment(db, 'payment-approve', 'manager-1', true);
    expect((await readReservation('payment-approve')).data())
      .toMatchObject({ estado: 'confirmada', estadoPago: 'simulado_confirmado', pagoConfirmadoPorUid: 'manager-1' });
    expect((await getDoc(doc(db, 'ocupacionesReservas', confirmedSlot.idsOcupacion[0]))).get('personasOcupadas')).toBe(2);

    const rejectedSlot = { ...confirmedSlot, inicio: new Date(2030, 0, 15, 10), fin: new Date(2030, 0, 15, 11), idsOcupacion: [occupancyId(ZONE_ID, RESERVATION_DATE, new Date(2030, 0, 15, 10)), occupancyId(ZONE_ID, RESERVATION_DATE, new Date(2030, 0, 15, 10, 30))] };
    await seedReservation('payment-reject', rejectedSlot, { estado: 'pendiente_confirmacion' });
    await seedReservationLocks('payment-reject', rejectedSlot);
    await confirmReservationPayment(db, 'payment-reject', 'manager-1', false);
    expect((await readReservation('payment-reject')).data())
      .toMatchObject({ estado: 'rechazada', estadoPago: 'simulado_rechazado' });
    expect((await getDoc(doc(db, 'ocupacionesReservas', rejectedSlot.idsOcupacion[0]))).get('personasOcupadas')).toBe(0);
  });

  it('rejects missing or already reviewed payment requests', async () => {
    await expect(confirmReservationPayment(db, 'missing-reservation', 'manager-1', true))
      .rejects.toThrow('ya no existe');
    await seedReservation('already-reviewed', firstSlot(), { estado: 'confirmada' });
    await expect(confirmReservationPayment(db, 'already-reviewed', 'manager-1', false))
      .rejects.toThrow('ya fue revisada');
  });

  it('blocks free occupancy slots, refuses occupied slots, and releases existing blocks', async () => {
    const zone = makeZone();
    const slot = firstSlot(zone);
    const input = { db, communityId: COMMUNITY_ID, zone, slot, actorUid: 'manager-1', reason: '  Limpieza  ', blocked: true };
    await setReservationSlotBlock(input);
    expect((await getDoc(doc(db, 'ocupacionesReservas', slot.idsOcupacion[0]))).data())
      .toMatchObject({ bloqueada: true, motivoBloqueo: 'Limpieza', bloqueadaPorUid: 'manager-1' });
    const blockedSlots = buildReservationSlots(zone, RESERVATION_DATE, 60, await loadDailyOccupancies(db, COMMUNITY_ID, ZONE_ID, RESERVATION_DATE));
    expect(blockedSlots[0]).toMatchObject({ disponible: false, motivo: 'Limpieza' });

    await setDoc(doc(db, 'ocupacionesReservas', slot.idsOcupacion[0]), { personasOcupadas: 1 }, { merge: true });
    await expect(setReservationSlotBlock({ ...input, reason: 'Ocupada' })).rejects.toThrow('reservas activas');
    await setReservationSlotBlock({ ...input, blocked: false });
    expect((await getDoc(doc(db, 'ocupacionesReservas', slot.idsOcupacion[0]))).exists()).toBe(false);
  });

  it('loads only occupancies for the requested community, zone, and local date', async () => {
    const slot = firstSlot();
    const [slotId] = slot.idsOcupacion;
    await setDoc(doc(db, 'ocupacionesReservas', slotId), { idComunidad: COMMUNITY_ID, idZonaComun: ZONE_ID, fechaDia: dateKey(slot.inicio) });
    await setDoc(doc(db, 'ocupacionesReservas', 'other-community'), { idComunidad: 'other', idZonaComun: ZONE_ID, fechaDia: dateKey(slot.inicio) });
    await setDoc(doc(db, 'ocupacionesReservas', 'other-day'), { idComunidad: COMMUNITY_ID, idZonaComun: ZONE_ID, fechaDia: '20300116' });

    await expect(loadDailyOccupancies(db, COMMUNITY_ID, ZONE_ID, RESERVATION_DATE))
      .resolves.toMatchObject([{ id: slotId, idComunidad: COMMUNITY_ID }]);
  });
});
