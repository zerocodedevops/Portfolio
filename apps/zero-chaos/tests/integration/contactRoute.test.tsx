// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import Contacto, { meta } from "../../app/routes/contacto";
import Home, { meta as homeMeta } from "../../app/routes/_index";
import Integrales, { meta as integralesMeta } from "../../app/routes/reformas-integrales-madrid";
import Cocinas, { meta as kitchenMeta } from "../../app/routes/reformas-cocinas-madrid";
import Banos, { meta as bathMeta } from "../../app/routes/reformas-banos-madrid";
import SobreNosotros, { meta as aboutMeta } from "../../app/routes/sobre-nosotros";
import Proyectos from "../../app/routes/proyectos";
import Blog from "../../app/routes/blog._index";
import BlogPost from "../../app/routes/blog.$slug";
import Barrio from "../../app/routes/reformas-madrid.$barrio";
import { SchemaFAQ } from "../../src/core/seo/SchemaFAQ";
import { SchemaLocalBusiness } from "../../src/core/seo/SchemaLocalBusiness";

if (!globalThis.IntersectionObserver) {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
}

beforeEach(() => {
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("matchMedia", vi.fn(() => ({
    matches: false,
    media: "(prefers-reduced-motion: no-preference)",
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("React Router contact route integration", () => {
  it("renders the standalone home route with its primary sections and local contact paths", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Home />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("El espacio que imaginas.");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("La obra, bajo control.");
    expect(screen.getByRole("navigation", { name: "Navegación principal" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Cuéntanos tu proyecto/ })).toHaveAttribute("href", "/contacto");
    expect(screen.getAllByRole("link", { name: /Reformas integrales/ }).every((link) =>
      link.getAttribute("href") === "/reformas-integrales-madrid",
    )).toBe(true);
    expect(screen.getByRole("heading", { name: /Cada espacio/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Claridad en/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Hablemos/ })).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();

    expect(homeMeta({} as Parameters<typeof homeMeta>[0])).toContainEqual({
      title: "Reformas integrales en Madrid con diseño cuidado | Zero Chaos",
    });
  });

  it("opens and closes the mobile navigation without leaving body scroll locked", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Home />
      </MemoryRouter>,
    );

    const toggle = screen.getByRole("button", { name: "Abrir menú" });
    await user.click(toggle);
    const closeToggle = screen.getAllByRole("button", { name: "Cerrar menú" })
      .find((button) => button.hasAttribute("aria-expanded"));
    expect(closeToggle).toHaveAttribute("aria-expanded", "true");
    expect(document.body.style.overflow).toBe("hidden");

    const mobileNavigation = screen.getByRole("navigation", { name: "Navegación móvil" });
    expect(within(mobileNavigation).getByRole("link", { name: "Servicios" })).toHaveAttribute("href", "/reformas/#servicios");
    const mobileDialog = screen.getByRole("dialog", { name: "Menú de navegación" });
    await user.click(within(mobileDialog).getByRole("button", { name: "Cerrar menú" }));
    expect(screen.getByRole("button", { name: "Abrir menú" })).toHaveAttribute("aria-expanded", "false");
    expect(document.body.style.overflow).toBe("");
  });

  it("renders the integral renovation route with configured content, FAQs and contact metadata", () => {
    render(
      <MemoryRouter initialEntries={["/reformas-integrales-madrid"]}>
        <Integrales />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("con intención.");
    expect(screen.getByRole("heading", { name: /Una reforma/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Antes de/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Cuéntanos qué necesitas/ })).toHaveAttribute("href", "/contacto");
    expect(screen.getByRole("link", { name: /Contactar con ZeroChaos/ })).toHaveAttribute("href", "/contacto");
    expect(integralesMeta({} as Parameters<typeof integralesMeta>[0])).toContainEqual({
      title: "Reformas integrales en Madrid | Zero Chaos",
    });
  });

  it.each([
    { name: "cocina", Component: Cocinas, meta: kitchenMeta, title: "Reformas de cocinas en Madrid | Zero Chaos", question: "¿Se puede reformar una cocina sin cambiar toda la distribución?" },
    { name: "baño", Component: Banos, meta: bathMeta, title: "Reformas de baños en Madrid | Zero Chaos", question: "¿Puede actualizarse un baño pequeño?" },
  ])("renders the configured $name route, its relevant FAQ and contact action", ({ Component, meta: routeMeta, title, question }) => {
    render(
      <MemoryRouter initialEntries={["/service"]}>
        <Component />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("con intención.");
    expect(screen.getByText(question)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Cuéntanos qué necesitas/ })).toHaveAttribute("href", "/contacto");
    expect(routeMeta({} as Parameters<typeof routeMeta>[0])).toContainEqual({ title });
  });

  it("renders the about route and its three stated design principles", () => {
    render(
      <MemoryRouter initialEntries={["/sobre-nosotros"]}>
        <SobreNosotros />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Más intención.");
    expect(screen.getByRole("heading", { name: /La calma/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Tres principios/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Escuchar antes de proyectar" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Elegir con criterio" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Dar claridad al proceso" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Hablemos de tu proyecto/ })).toHaveAttribute("href", "/contacto");
    expect(aboutMeta({} as Parameters<typeof aboutMeta>[0])).toContainEqual({
      title: "Nuestra filosofía | Zero Chaos",
    });
  });

  it("renders a configured borough page and routes its CTA to contact", () => {
    render(
      <MemoryRouter initialEntries={["/reformas-madrid/chamberi"]}>
        <Routes>
          <Route path="/reformas-madrid/:barrio" element={<Barrio />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Chamberí.");
    expect(screen.getByText(/Propuestas para viviendas de Chamberí/)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Imagen de inspiración para una vivienda en Madrid" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Hablar de mi espacio" })).toHaveAttribute("href", "/contacto");
  });

  it("redirects an unknown borough slug to the standalone home route", async () => {
    render(
      <MemoryRouter initialEntries={["/reformas-madrid/no-existe"]}>
        <Routes>
          <Route path="/reformas-madrid/:barrio" element={<Barrio />} />
          <Route path="/" element={<h1>Inicio Zero Chaos</h1>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { level: 1, name: "Inicio Zero Chaos" })).toBeInTheDocument();
  });

  it("labels the projects page as inspiration rather than completed client work", () => {
    render(
      <MemoryRouter initialEntries={["/proyectos"]}>
        <Proyectos />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Espacios con");
    expect(screen.getByRole("heading", { name: /Ideas, no obras/ })).toBeInTheDocument();
    expect(screen.getByText(/No representan proyectos realizados ni trabajos propios/)).toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: /inspiración/ })).toHaveLength(3);
    expect(screen.getByRole("link", { name: /Cuéntanos tu idea/ })).toHaveAttribute("href", "/contacto");
  });

  it("renders all editorial cards in the blog and keeps each route tied to its slug", () => {
    render(
      <MemoryRouter initialEntries={["/proyectos/zero-chaos/blog"]}>
        <Blog />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1, name: /Blog de Reformas/ })).toBeInTheDocument();
    const cards = screen.getAllByRole("link", { name: /Leer más/ });
    expect(cards).toHaveLength(5);
    expect(cards.map((card) => card.getAttribute("href"))).toEqual([
      "/proyectos/zero-chaos/blog/consejos-reforma-integral-sin-estres",
      "/proyectos/zero-chaos/blog/tendencias-reformas-cocinas-2024",
      "/proyectos/zero-chaos/blog/ahorrar-espacio-reforma-bano",
      "/proyectos/zero-chaos/blog/importancia-contrato-blindado-reformas",
      "/proyectos/zero-chaos/blog/reformas-edificios-historicos-madrid",
    ]);
    expect(screen.getByText(/Consejos expertos, tendencias de diseño/)).toBeInTheDocument();
  });

  it("renders a known article into headings and paragraphs and provides its contact CTA", () => {
    render(
      <MemoryRouter initialEntries={["/blog/consejos-reforma-integral-sin-estres"]}>
        <Routes><Route path="/blog/:slug" element={<BlogPost />} /></Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "5 Consejos para una Reforma Integral sin Estrés" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Planificación: El Secreto del Éxito" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "1. Define un presupuesto real" })).toBeInTheDocument();
    expect(screen.getByText(/Antes de tirar el primer tabique/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "← Volver al Blog" })).toHaveAttribute("href", "/proyectos/zero-chaos/blog");
    expect(screen.getByRole("link", { name: "Pide Presupuesto Gratis" })).toHaveAttribute(
      "href", "/proyectos/zero-chaos/contacto",
    );
  });

  it("shows the explicit not-found page for an unknown article slug", () => {
    render(
      <MemoryRouter initialEntries={["/blog/no-existe"]}>
        <Routes><Route path="/blog/:slug" element={<BlogPost />} /></Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Artículo no encontrado" })).toBeInTheDocument();
    expect(screen.getByText("Lo sentimos, no hemos podido encontrar el artículo solicitado.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Pide Presupuesto Gratis" })).not.toBeInTheDocument();
  });

  it("renders the real contact page, configured email links and an embedded-safe back link", () => {
    render(
      <MemoryRouter basename="/reformas" initialEntries={["/reformas/contacto"]}>
        <Contacto />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Tu idea merece");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("un buen comienzo.");
    expect(screen.getByRole("heading", { name: /Cuatro datos/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Escribir un correo/ })).toHaveAttribute(
      "href",
      "mailto:admin@zerocode-devops.com?subject=Hablemos%20de%20mi%20proyecto",
    );
    expect(screen.getByRole("link", { name: "← Volver a ZeroChaos" })).toHaveAttribute("href", "/reformas");
    expect(screen.getByText(/El mensaje solo se enviará cuando lo confirmes/)).toBeInTheDocument();
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });

  it("serializes FAQ and local-business data as valid, matching JSON-LD", () => {
    const faq = { question: "¿Cómo empieza?", answer: "Con una visita." };
    const business = {
      name: "Zero Chaos",
      description: "Reformas en Madrid.",
      url: "https://example.test/reformas",
      phone: "+34910000000",
      address: "Calle de prueba, 1",
      image: "https://example.test/obra.jpg",
      email: "hola@example.test",
      logo: "https://example.test/logo.svg",
      city: "Madrid",
    };
    const { container } = render(
      <>
        <SchemaFAQ faqs={[faq]} />
        <SchemaLocalBusiness {...business} />
      </>,
    );

    const scripts = Array.from(container.querySelectorAll('script[type="application/ld+json"]'));
    expect(scripts).toHaveLength(2);
    expect(JSON.parse(scripts[0].textContent || "")).toEqual({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [{
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      }],
    });
    expect(JSON.parse(scripts[1].textContent || "")).toEqual({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: business.name,
      description: business.description,
      url: business.url,
      telephone: business.phone,
      email: business.email,
      logo: business.logo,
      address: {
        "@type": "PostalAddress",
        streetAddress: business.address,
        addressLocality: business.city,
        addressRegion: "Madrid",
        addressCountry: "ES",
      },
      image: business.image,
    });
  });

  it("provides route-specific title and description metadata", () => {
    const entries = meta({} as Parameters<typeof meta>[0]);
    expect(entries).toContainEqual({
      title: "Pide Presupuesto de Reforma | Contacto | Zero Chaos",
    });
    expect(entries).toContainEqual({
      name: "description",
      content: "Cuéntanos qué espacio quieres transformar y qué necesitas. Hablemos de tu proyecto de reforma en Madrid.",
    });
  });
});
