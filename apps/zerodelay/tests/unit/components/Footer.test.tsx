import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Footer from '../../../src/components/common/Footer';

describe('Footer Component', () => {
  it('renders company information', () => {
    render(
      <BrowserRouter>
        <Footer />
      </BrowserRouter>
    );

    expect(screen.getByRole('heading', { name: 'ZeroDelay' })).toBeInTheDocument();
    expect(
      screen.getByText(/Planificamos contigo los detalles de tu mudanza/i)
    ).toBeInTheDocument();
  });

  it('renders contact information', () => {
    render(
      <BrowserRouter>
        <Footer />
      </BrowserRouter>
    );

    expect(screen.getByRole('link', { name: '91 262 27 12' })).toHaveAttribute(
      'href',
      'tel:+34912622712'
    );
    expect(screen.getByRole('link', { name: 'info@zerodelay.es' })).toHaveAttribute(
      'href',
      'mailto:info@zerodelay.es'
    );
  });

  it('renders navigation and legal links', () => {
    render(
      <BrowserRouter>
        <Footer />
      </BrowserRouter>
    );

    expect(screen.getByRole('link', { name: 'Aviso legal' })).toHaveAttribute('href', '/aviso-legal');
    expect(screen.getByRole('link', { name: 'Privacidad' })).toHaveAttribute('href', '/privacidad');
    expect(screen.getByRole('link', { name: 'Cookies' })).toHaveAttribute('href', '/cookies');
    expect(screen.getByRole('link', { name: 'Servicios' })).toHaveAttribute('href', '/servicios');
  });
});
