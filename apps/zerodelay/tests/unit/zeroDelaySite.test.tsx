import { fireEvent, render, screen, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import ZeroDelaySite from '../../src/pages/ZeroDelaySite';

function renderSite() {
  return render(
    <HelmetProvider>
      <ZeroDelaySite />
    </HelmetProvider>,
  );
}

describe('ZeroDelaySite', () => {
  it('mounts the active site through the application entry component', () => {
    render(
      <HelmetProvider>
        <App />
      </HelmetProvider>,
    );

    expect(screen.getByRole('heading', { name: /tu mudanza, bien pensada/i })).toBeInTheDocument();
    expect(document.querySelector('#zero-delay-site')).toBeInTheDocument();
  });

  it('renders the real static homepage and replaces its local asset tokens', () => {
    renderSite();

    expect(screen.getByRole('heading', { name: /tu mudanza, bien pensada/i })).toBeInTheDocument();
    expect(document.querySelector('#desktop-nav a[href="#servicios"]')).toHaveTextContent('Servicios');
    expect(document.querySelector('#desktop-nav a[href="#planificador"]')).toHaveTextContent('Rutas');
    expect(document.querySelector<HTMLImageElement>('#inicio img[src*="hero.webp"]')?.src).toContain('/src/assets/zero-delay-html/hero.webp');
    expect(document.querySelector<HTMLImageElement>('#inicio img[src*="hero.webp"]')?.alt).toMatch(/descarga un mueble/i);
    expect(document.querySelector<HTMLImageElement>('#servicios img[src*="hogar.webp"]')?.alt).toMatch(/salón preparado/i);
    expect(document.querySelector<HTMLImageElement>('#servicios img[src*="oficina.webp"]')?.alt).toMatch(/oficina acristalada/i);
    expect(document.querySelector<HTMLImageElement>('#servicios img[src*="guardamuebles.webp"]')?.alt).toMatch(/guardamuebles/i);
    expect(document.querySelector<HTMLImageElement>('#servicios img[src*="grupajes.webp"]')?.alt).toMatch(/transporte compartido/i);
    expect(document.head.querySelector('title')).toHaveTextContent('Zero Delay | Logística y mudanzas');
  });

  it('keeps the demo quote form local, validates required fields, and announces simulated submission', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    renderSite();
    const form = document.querySelector<HTMLFormElement>('#quoteForm')!;

    fireEvent.submit(form);
    expect(form.querySelector('[data-demo-status]')).not.toBeInTheDocument();

    fireEvent.change(form.querySelector('#origen')!, { target: { value: 'Madrid' } });
    fireEvent.change(form.querySelector('#destino')!, { target: { value: 'Valencia' } });
    fireEvent.submit(form);

    expect(screen.getByRole('status')).toHaveTextContent(/no se ha enviado ni almacenado/i);
    expect(form.querySelector('#origen')).toHaveValue('');
    expect(form.querySelector('#destino')).toHaveValue('');
    expect(open).not.toHaveBeenCalled();
    open.mockRestore();
  });

  it('preserves entered values and omits the status message when browser validation rejects the form', () => {
    renderSite();
    const form = document.querySelector<HTMLFormElement>('#quoteForm')!;
    const reportValidity = vi.spyOn(form, 'reportValidity').mockReturnValue(false);
    const origin = form.querySelector<HTMLInputElement>('#origen')!;
    fireEvent.change(origin, { target: { value: 'Madrid' } });

    fireEvent.submit(form);

    expect(reportValidity).toHaveBeenCalledOnce();
    expect(origin).toHaveValue('Madrid');
    expect(form.querySelector('[data-demo-status]')).not.toBeInTheDocument();
  });

  it('points the preparation CTA at the planner and keeps the destination local', () => {
    renderSite();
    const cta = screen.getByRole('link', { name: /Cuéntanos tu mudanza/ });
    expect(cta).toHaveAttribute('href', '#planificador');
    expect(document.querySelector('#planificador')).toBeInTheDocument();
    expect(cta).not.toHaveAttribute('target');
  });

  it('supports keyboard selection and labels every required field in the planner', () => {
    renderSite();
    const form = document.querySelector<HTMLFormElement>('#quoteForm')!;
    const fields = within(form);

    expect(fields.getByLabelText('¿Qué necesitas mover?')).toHaveValue('Mudanza de hogar');
    expect(fields.getByLabelText('Origen')).toHaveAttribute('required');
    expect(fields.getByLabelText('Destino')).toHaveAttribute('required');
    expect(fields.getByText(/no introduzcas información real/i)).toBeInTheDocument();

    fireEvent.change(fields.getByLabelText('¿Qué necesitas mover?'), { target: { value: 'Grupajes' } });
    expect(fields.getByLabelText('¿Qué necesitas mover?')).toHaveValue('Grupajes');
  });

  it('replaces an earlier simulated status when the valid demo form is submitted again', () => {
    renderSite();
    const form = document.querySelector<HTMLFormElement>('#quoteForm')!;
    fireEvent.change(form.querySelector('#origen')!, { target: { value: 'Madrid' } });
    fireEvent.change(form.querySelector('#destino')!, { target: { value: 'Valencia' } });

    fireEvent.submit(form);
    fireEvent.submit(form);

    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent(/no se ha enviado ni almacenado/i);
  });

  it('closes the embedded mobile details menu when a menu link is clicked', () => {
    renderSite();
    const details = document.querySelector<HTMLDetailsElement>('details');
    details!.open = true;

    fireEvent.click(details!.querySelector('a[href="#servicios"]')!);

    expect(details).not.toHaveAttribute('open');
  });

  it('removes delegated event listeners when unmounted', () => {
    const { unmount } = renderSite();
    const root = document.querySelector('#zero-delay-site')!;
    const form = root.querySelector('#quoteForm')!;
    const removeRootListener = vi.spyOn(root, 'removeEventListener');
    const removeFormListener = vi.spyOn(form, 'removeEventListener');

    unmount();

    expect(removeRootListener).toHaveBeenCalledWith('click', expect.any(Function));
    expect(removeFormListener).toHaveBeenCalledWith('submit', expect.any(Function));
  });
});
