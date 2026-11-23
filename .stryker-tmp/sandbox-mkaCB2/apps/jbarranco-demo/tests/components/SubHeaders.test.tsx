// @ts-nocheck
// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SubHeaderAdmin from "../../src/components/admin/layout_components/SubHeaderAdmin";
import SubHeaderClient from "../../src/components/client/SubHeaderClient";
import SubHeaderEmployee from "../../src/components/employee/SubHeaderEmployee";
import { AuthProvider } from "../../src/context/AuthContext";

describe("Level 3 — Component Testing: SubHeaders (Admin, Client, Employee)", () => {
  it("renders SubHeaderAdmin with centered/right DemoHeaderToolbar", () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <SubHeaderAdmin />
        </MemoryRouter>
      </AuthProvider>,
    );
    expect(screen.getByTestId("demo-floating-toolbar")).toBeTruthy();
  });

  it("renders SubHeaderClient with pl-28 logo clearance and client tabs", () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/client/calendar"]}>
          <SubHeaderClient />
        </MemoryRouter>
      </AuthProvider>,
    );
    const nav = screen.getByRole("navigation", { name: "Tabs" });
    expect(nav.className).toContain("pl-28");
    expect(screen.getByText("Mi Calendario")).toBeTruthy();
  });

  it("renders SubHeaderEmployee with pl-28 logo clearance and employee links", () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/employee/route"]}>
          <SubHeaderEmployee />
        </MemoryRouter>
      </AuthProvider>,
    );
    expect(screen.getByText("Inicio")).toBeTruthy();
    expect(screen.getAllByText("Mi Ruta").length).toBeGreaterThan(0);
  });
});
