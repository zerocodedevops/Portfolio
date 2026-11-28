// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Routes, Route, useLocation } from "react-router-dom";
import DemoHeaderToolbar from "../../src/components/common/DemoHeaderToolbar";
import Login from "../../src/components/auth/Login";
import { AuthProvider } from "../../src/context/AuthContext";

function RouteProbe() {
  const location = useLocation();
  return <output data-testid="current-route">{location.pathname}</output>;
}

describe("Prioridad 3 — Interactive Component Coverage: Login & DemoHeaderToolbar", () => {
  it("handles mouseMove and mouseLeave 3D tilt and 1-click role login on Login", async () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/login"]}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/admin/*" element={<RouteProbe />} />
            <Route path="/" element={<RouteProbe />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    );

    const logo = screen.getByAltText("J.Barranco Logo");
    const stage = logo.closest("div[style]")?.parentElement;
    expect(stage).toBeTruthy();
    if (stage) {
      fireEvent.mouseMove(stage, { clientX: 100, clientY: 100 });
      fireEvent.mouseLeave(stage);
    }

    fireEvent.click(screen.getByTestId("quick-login-admin"));
    expect((await screen.findByTestId("current-route")).textContent).toBe("/admin");
    expect(sessionStorage.getItem("jbarranco_erp_demo_active_role")).toBe("admin");
  });

  it("handles role switching and reset clicks in DemoHeaderToolbar", async () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <>
            <DemoHeaderToolbar />
            <Routes>
              <Route path="/login" element={<RouteProbe />} />
              <Route path="/*" element={<RouteProbe />} />
            </Routes>
          </>
        </MemoryRouter>
      </AuthProvider>,
    );

    fireEvent.click(screen.getByTestId("demo-switch-cliente"));
    await waitFor(() => expect(screen.getByTestId("demo-switch-cliente").getAttribute("class")).toContain("bg-brand-blue"));
    expect(sessionStorage.getItem("jbarranco_erp_demo_active_role")).toBe("cliente");
    fireEvent.click(screen.getByTestId("demo-switch-empleado"));
    await waitFor(() => expect(screen.getByTestId("demo-switch-empleado").getAttribute("class")).toContain("bg-brand-blue"));
    expect(sessionStorage.getItem("jbarranco_erp_demo_active_role")).toBe("empleado");
    fireEvent.click(screen.getByTestId("demo-switch-admin"));
    await waitFor(() => expect(screen.getByTestId("demo-switch-admin").getAttribute("class")).toContain("bg-brand-blue"));
    expect(sessionStorage.getItem("jbarranco_erp_demo_active_role")).toBe("admin");
    fireEvent.click(screen.getByTestId("demo-reset-button"));
    expect((await screen.findByTestId("current-route")).textContent).toBe("/login");
    expect(sessionStorage.getItem("jbarranco_erp_demo_active_role")).toBeNull();
  });
});
