// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router-dom";
import { HomeProjectGallery } from "./HomeProjectGallery";

if (!globalThis.IntersectionObserver) {
  globalThis.IntersectionObserver = class {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  } as unknown as typeof IntersectionObserver;
}

describe("HomeProjectGallery — Forensic checks", () => {
  afterEach(cleanup);

  it("renders NeighNet without a space and J.Barranco production diptych", () => {
    render(
      <MemoryRouter>
        <HomeProjectGallery />
      </MemoryRouter>,
    );

    expect(screen.getByText("NeighNet")).toBeTruthy();
    expect(screen.queryByText("Neigh Net")).toBeNull();
    expect(screen.getByText("Zero Chaos")).toBeTruthy();
    expect(screen.getByText("Zero Plague")).toBeTruthy();
  });

  it("connects all nine demo cards to their declared local routes and labels them as simulated", () => {
    render(
      <MemoryRouter>
        <HomeProjectGallery />
      </MemoryRouter>,
    );

    const projects = [
      ["Zero Chaos", "/proyectos/zero-chaos"],
      ["Zero Delay", "/proyectos/zerodelay"],
      ["Zero Shop", "/proyectos/zeroshop"],
      ["Zero Vanity", "/proyectos/zerovanity"],
      ["Zero Breakdown", "/proyectos/zero-breakdown"],
      ["Zero Risk", "/proyectos/zerorisk.html"],
      ["Zero Atelier", "/proyectos/zeroatelier.html"],
      ["Zero Plague", "/proyectos/zeroplague/index.html"],
      ["NeighNet", "/proyectos/neighnet"],
    ] as const;

    for (const [name, href] of projects) {
      const heading = screen.getByRole("heading", { name });
      const card = heading.closest("article");
      expect(card).not.toBeNull();
      expect(within(card!).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([href, href]);
      expect(within(card!).getByText("DEMO · DATOS SIMULADOS")).toBeInTheDocument();
      expect(within(card!).getByRole("img")).toHaveAttribute("loading", "lazy");
      expect(within(card!).getByRole("img")).toHaveAttribute("decoding", "async");
    }
  });

  it("distinguishes the public J.Barranco site from the internal ERP demo", () => {
    render(
      <MemoryRouter>
        <HomeProjectGallery />
      </MemoryRouter>,
    );

    const publicLink = screen.getByRole("link", { name: "Visitar web comercial" });
    expect(publicLink).toHaveAttribute("href", "https://jbarrancolimpieza.com");
    expect(publicLink).toHaveAttribute("target", "_blank");
    expect(publicLink).toHaveAttribute("rel", "noopener noreferrer");

    const demoLink = screen.getByRole("link", { name: "Explorar demo del ERP" });
    expect(demoLink).toHaveAttribute("href", "/proyectos/jbarranco");
    expect(demoLink).not.toHaveAttribute("target", "_blank");
    expect(screen.getByText("Datos reales protegidos mediante entorno demo aislado")).toBeInTheDocument();
  });
});
