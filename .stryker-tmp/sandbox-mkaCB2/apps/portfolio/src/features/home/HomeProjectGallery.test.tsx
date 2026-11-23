// @ts-nocheck
// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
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
});
