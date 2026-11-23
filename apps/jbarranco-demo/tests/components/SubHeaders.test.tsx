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

  it("renders SubHeaderEmployee across all routes and highlights active tab", () => {
    const cases: Array<{ path: string; expectedHeading: string | null }> = [
      { path: "/employee", expectedHeading: null },
      { path: "/employee/", expectedHeading: null },
      { path: "/employee/route", expectedHeading: "Mi Ruta" },
      { path: "/employee/inventory", expectedHeading: "Solicitar Material" },
      { path: "/employee/documents", expectedHeading: "Documentos" },
      { path: "/employee/settings", expectedHeading: "Perfil" },
      { path: "/employee/unknown", expectedHeading: "Panel de Empleado" },
    ];

    for (const { path, expectedHeading } of cases) {
      const { unmount } = render(
        <AuthProvider>
          <MemoryRouter initialEntries={[path]}>
            <SubHeaderEmployee />
          </MemoryRouter>
        </AuthProvider>,
      );

      expect(screen.getByText("Inicio")).toBeTruthy();
      const heading = screen.queryByRole("heading", { level: 1 });
      if (expectedHeading) {
        expect(heading?.textContent).toBe(expectedHeading);
      } else {
        expect(heading).toBeNull();
      }
      unmount();
    }
  });
});
