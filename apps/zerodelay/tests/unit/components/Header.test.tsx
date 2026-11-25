import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Header from '../../../src/components/common/Header';

describe('Header Component', () => {
  it('renders brand, navigation links, and primary CTA', () => {
    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    expect(screen.getByRole('link', { name: /ZeroDelay, inicio/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Servicios' })).toHaveAttribute('href', '/servicios');
    expect(screen.getByRole('link', { name: 'Cómo trabajamos' })).toHaveAttribute('href', '/nosotros');
    expect(screen.getByRole('link', { name: 'Rutas' })).toHaveAttribute('href', '/ubicacion');
    expect(screen.getByRole('link', { name: /Planificar mudanza/i })).toHaveAttribute(
      'href',
      '/contacto'
    );
  });

  it('toggles mobile menu aria-expanded state when button is clicked', () => {
    window.innerWidth = 500;
    window.dispatchEvent(new Event('resize'));

    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    const toggleButton = screen.getByRole('button', { name: 'Abrir menú' });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Cerrar menú' })).toBeInTheDocument();

    // Clicking brand logo closes mobile menu (covers line 10 onClick)
    fireEvent.click(screen.getByRole('link', { name: /ZeroDelay, inicio/i }));
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    // Re-open and click a nav link to close mobile menu (covers line 12 onClick)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }));
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('link', { name: 'Servicios' }));
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
  });
});
