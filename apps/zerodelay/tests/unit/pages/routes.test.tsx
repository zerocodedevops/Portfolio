import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import About from '../../../src/pages/About';
import Blog from '../../../src/pages/Blog';
import Contact from '../../../src/pages/Contact';
import Home from '../../../src/pages/Home';
import Location from '../../../src/pages/Location';
import Services from '../../../src/pages/Services';

function renderPage(page: React.ReactNode) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/zerodelay/']}>{page}</MemoryRouter>
    </HelmetProvider>,
  );
}

describe('standalone route page components', () => {
  it('renders the homepage content and all four service tiles', () => {
    renderPage(<Home />);

    expect(screen.getByRole('heading', { name: 'Tu mudanza,bien pensada.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Servicios para cada traslado.' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Mudanza de hogar|Traslado de oficina|Guardamuebles|Grupajes/ })).toHaveLength(4);
    expect(screen.getByRole('heading', { name: 'Un proceso paso a paso.' })).toBeInTheDocument();
  });

  it.each([
    [About, 'Cada traslado empieza con una conversación concreta.'],
    [Blog, 'Cinco apuntes para ordenar tu mudanza.'],
    [Contact, 'Cuatro datos nos ayudan a empezar.'],
    [Location, 'Tu origen y destino marcan el recorrido.'],
    [Services, 'La mudanza se diseña alrededor de tu ruta.'],
  ])('renders the %s page heading and meaningful actions', (Page, heading) => {
    renderPage(<Page />);

    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
    expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
  });

  it('exposes safe external contact links and descriptive service imagery', () => {
    renderPage(<Contact />);
    const whatsApp = screen.getByRole('link', { name: 'Abrir conversación ↗' });
    expect(whatsApp).toHaveAttribute('target', '_blank');
    expect(whatsApp).toHaveAttribute('rel', 'noopener noreferrer');

    renderPage(<Services />);
    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(4);
    expect(images.every((image) => image.getAttribute('alt')?.startsWith('Imagen ilustrativa'))).toBe(true);
  });
});
