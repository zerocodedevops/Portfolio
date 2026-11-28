// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import toast from 'react-hot-toast';
import { collection, db, doc, getDocs, resetDemoStore, setDoc } from '../../demo/demoStore';
import { loginAsAdmin, loginAsOwner, signOut } from '../../demo/demoAuth';
import type { VecinoData, ZonaComun } from '../../types/domain';
import Reservas from '../Reservas';

const COMMUNITY_ID = 'reservas-ui-community';
const ZONE_ID = 'reservas-ui-pool';
const RESIDENT_UID = 'demo-uid-portal2-1a';
(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const resident = {
  id: RESIDENT_UID,
  uid: RESIDENT_UID,
  idComunidad: COMMUNITY_ID,
  idVivienda: 'home-reservas-ui',
  rol: 'propietario',
  estado: 'confirmado',
  datosPersonales: { nombre: 'Ada', apellidos: 'Vecina', portal: '1', piso: '2', letra: 'A' },
} as VecinoData;

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/dashboard/reservas']}>
      <Routes>
        <Route path="/dashboard" element={<Outlet context={[resident]} />}>
          <Route path="reservas" element={<Reservas />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

function dateValue(date: Date) {
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

function makeZone(date: Date, overrides: Partial<ZonaComun> = {}): ZonaComun {
  return {
    id: ZONE_ID,
    idComunidad: COMMUNITY_ID,
    nombre: 'Piscina de pruebas',
    descripcion: 'Espacio de prueba para el flujo de reserva.',
    capacidadMaxima: 8,
    maxPersonasPorReserva: 4,
    reservaHabilitada: true,
    activa: true,
    modoDisponibilidad: 'exclusiva',
    precioCentimos: 0,
    duracionesReservaMinutos: [60],
    pasoReservaMinutos: 60,
    horarioSemanal: { [String(date.getDay())]: [{ inicio: '09:00', fin: '11:00' }] },
    ...overrides,
  };
}

beforeEach(async () => {
  await act(async () => {
    resetDemoStore();
    await signOut();
    loginAsOwner();
  });
});

afterEach(async () => {
  vi.restoreAllMocks();
  await act(async () => {
    await signOut();
    resetDemoStore();
  });
});

describe('Reservas page with the local demo store', () => {
  it('exposes labeled controls and completes a free reservation from zone selection to confirmation', async () => {
    const user = userEvent.setup();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const zone = makeZone(tomorrow);
    await act(async () => {
      await setDoc(doc(db, 'vecinos', RESIDENT_UID), {
        uid: RESIDENT_UID, idComunidad: COMMUNITY_ID, idVivienda: resident.idVivienda,
      });
      await setDoc(doc(db, 'zonasComunes', ZONE_ID), zone);
    });

    renderPage();

    expect(await screen.findByRole('heading', { name: 'Reservas comunitarias', level: 1 })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Piscina de pruebas', level: 3 })).toBeInTheDocument();
    const zoneCard = screen.getByRole('heading', { name: 'Piscina de pruebas', level: 3 }).closest('article');
    expect(zoneCard).not.toBeNull();
    const chooseZone = within(zoneCard as HTMLElement).getByRole('button');
    expect(chooseZone).toBeEnabled();
    await act(async () => user.click(chooseZone));
    expect(zoneCard).toHaveClass('ring-2');

    expect(await screen.findByText('Disponibilidad en tiempo real')).toBeInTheDocument();
    const dayInput = screen.getByLabelText('Día');
    act(() => fireEvent.change(dayInput, { target: { value: dateValue(tomorrow) } }));
    expect(screen.getByLabelText('Duración')).toHaveValue('60');

    const slotButton = await screen.findByRole('button', { name: /09:00–10:00/ });
    await user.click(slotButton);
    expect(slotButton).toHaveAttribute('aria-pressed', 'true');
    await act(async () => user.click(screen.getByRole('button', { name: 'Confirmar reserva gratuita' })));

    const reservationHeadings = await screen.findAllByRole('heading', { name: 'Piscina de pruebas', level: 3 });
    const reservationHeading = reservationHeadings.at(-1);
    if (!reservationHeading) throw new Error('La reserva confirmada debe aparecer en Mis reservas.');
    const reservation = reservationHeading.closest('article');
    if (!reservation) throw new Error('La tarjeta de reserva confirmada debe existir.');
    expect(within(reservation).getByRole('heading', { name: 'Piscina de pruebas' })).toBeInTheDocument();
    expect(within(reservation).getByText('Confirmada')).toBeInTheDocument();
    expect(within(reservation).getByText(/Gratuita/)).toBeInTheDocument();
    await waitFor(async () => {
      const saved = await getDocs(collection(db, 'reservas'));
      expect(saved.docs.some((entry) => entry.get('idVecino') === RESIDENT_UID && entry.get('idComunidad') === COMMUNITY_ID)).toBe(true);
    });
    expect(screen.queryByText('Disponibilidad en tiempo real')).not.toBeInTheDocument();
  });

  it('shows the empty community state without exposing another community’s zones', async () => {
    await act(async () => setDoc(doc(db, 'zonasComunes', 'other-community-zone'), makeZone(new Date(), {
      id: 'other-community-zone', idComunidad: 'another-community',
    })));

    renderPage();

    expect(await screen.findByText('Todavía no hay zonas configuradas para esta comunidad.')).toBeInTheDocument();
    expect(screen.getByText('0 espacios')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Piscina de pruebas' })).not.toBeInTheDocument();
  });

  it('blocks a resident from opening zone management controls', async () => {
    renderPage();

    expect(await screen.findByText('Aún no tienes reservas registradas.')).toBeInTheDocument();
    expect(screen.queryByText('Zonas reservables')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Añadir zona' })).not.toBeInTheDocument();
  });

  it('allows the board president to create a valid zone and shows it in the catalog', async () => {
    const user = userEvent.setup();
    await act(async () => loginAsAdmin());
    const president = {
      ...resident,
      uid: 'demo-uid-portal1-1a',
      id: 'demo-uid-portal1-1a',
      rol: 'propietario',
      cargo: 'Presidente',
    } as VecinoData;

    render(
      <MemoryRouter initialEntries={['/dashboard/reservas']}>
        <Routes>
          <Route path="/dashboard" element={<Outlet context={[president]} />}>
            <Route path="reservas" element={<Reservas />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    await user.click(await screen.findByText(/Gestionar zonas y solicitudes/));
    await user.click(await screen.findByRole('button', { name: 'Añadir zona' }));
    await user.type(screen.getByLabelText('Nombre'), 'Sala multiusos');
    await user.type(screen.getByLabelText('Descripción'), 'Sala para reuniones vecinales.');
    await user.type(screen.getByLabelText('Aforo del recurso'), '20');
    await user.type(screen.getByLabelText('Máximo por reserva'), '10');
    await user.click(screen.getByRole('button', { name: /^Añadir zona$/ }));

    expect((await screen.findAllByRole('heading', { name: 'Sala multiusos' })).length).toBeGreaterThan(0);
    await waitFor(async () => {
      const zones = await getDocs(collection(db, 'zonasComunes'));
      expect(zones.docs.some((entry) => entry.get('nombre') === 'Sala multiusos'
        && entry.get('idComunidad') === COMMUNITY_ID
        && entry.get('creadoPorUid') === president.uid)).toBe(true);
    });
  });

  it('keeps an invalid overlapping schedule open and shows a validation message', async () => {
    const user = userEvent.setup();
    await act(async () => loginAsAdmin());
    const president = { ...resident, rol: 'propietario', cargo: 'Presidente' } as VecinoData;
    render(
      <MemoryRouter initialEntries={['/dashboard/reservas']}>
        <Routes>
          <Route path="/dashboard" element={<Outlet context={[president]} />}>
            <Route path="reservas" element={<Reservas />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    await user.click(await screen.findByText(/Gestionar zonas y solicitudes/));
    await user.click(await screen.findByRole('button', { name: 'Añadir zona' }));
    await user.type(screen.getByLabelText('Nombre'), 'Sala con horario inválido');
    await user.type(screen.getByLabelText('Descripción'), 'Horario duplicado para comprobar validación.');
    await user.type(screen.getByLabelText('Aforo del recurso'), '10');
    await user.type(screen.getByLabelText('Máximo por reserva'), '5');
    const toastError = vi.spyOn(toast, 'error').mockImplementation(() => '');
    await user.click(screen.getByRole('checkbox', { name: 'Lunes' }));
    await user.click(screen.getAllByRole('button', { name: 'Añadir segundo tramo' })[0]);
    const timeInputs = screen.getAllByLabelText('Hasta');
    const reopenInputs = screen.getAllByLabelText('Reabre hasta');
    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '08:00' } });
    fireEvent.change(timeInputs[0], { target: { value: '18:00' } });
    fireEvent.change(screen.getByLabelText('Pausa desde'), { target: { value: '17:00' } });
    fireEvent.change(reopenInputs[0], { target: { value: '16:00' } });
    await user.click(screen.getByRole('button', { name: /^Añadir zona$/ }));

    expect(toastError).toHaveBeenCalledWith(expect.stringMatching(/Revisa los horarios/));
    expect(screen.getByLabelText('Nombre')).toHaveValue('Sala con horario inválido');
    expect(screen.queryByRole('heading', { name: 'Sala con horario inválido' })).not.toBeInTheDocument();
  });

  it('retires a zone only after confirmation and preserves the zone record', async () => {
    const user = userEvent.setup();
    await act(async () => loginAsAdmin());
    const president = { ...resident, rol: 'propietario', cargo: 'Presidente' } as VecinoData;
    const zone = makeZone(new Date(), { id: 'retire-zone', nombre: 'Pista de pruebas' });
    await act(async () => setDoc(doc(db, 'zonasComunes', zone.id), zone));
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(
      <MemoryRouter initialEntries={['/dashboard/reservas']}>
        <Routes>
          <Route path="/dashboard" element={<Outlet context={[president]} />}>
            <Route path="reservas" element={<Reservas />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    await user.click(await screen.findByText(/Gestionar zonas y solicitudes/));
    const zoneHeading = screen.getAllByRole('heading', { name: 'Pista de pruebas' }).at(-1);
    if (!zoneHeading) throw new Error('La tarjeta de gestión debe mostrar la zona existente.');
    const zoneCard = zoneHeading.closest('article');
    if (!zoneCard) throw new Error('La zona existente debe aparecer en la gestión.');
    await user.click(within(zoneCard).getByRole('button', { name: 'Retirar' }));
    expect(confirm).toHaveBeenCalledWith('¿Retirar «Pista de pruebas» del catálogo? Las reservas anteriores se conservarán.');
    expect((await getDocs(collection(db, 'zonasComunes'))).docs.some((entry) => entry.id === zone.id && entry.get('activa') === true)).toBe(true);

    confirm.mockReturnValue(true);
    await user.click(within(zoneCard).getByRole('button', { name: 'Retirar' }));

    expect(await screen.findByText('Retirada')).toBeInTheDocument();
    const saved = await getDocs(collection(db, 'zonasComunes'));
    expect(saved.docs.some((entry) => entry.id === zone.id && entry.get('activa') === false)).toBe(true);
    expect(confirm).toHaveBeenCalledTimes(2);
  });
});
