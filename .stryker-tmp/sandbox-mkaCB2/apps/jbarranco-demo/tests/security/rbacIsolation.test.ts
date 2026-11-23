// @ts-nocheck
import { beforeEach, describe, expect, it } from "vitest";
import { loginAsDemoRole } from "../../src/demo/demoAuth";
import { resetDemoEnvironment } from "../../src/demo/demoStore";
import { getDashboardRoute } from "../../src/utils/navigation";

describe("Level 11 — Security: RBAC, Role Isolation & Session Boundaries", () => {
  beforeEach(() => {
    resetDemoEnvironment();
  });

  it("isolates dashboard routes strictly by role", () => {
    expect(getDashboardRoute("admin")).toBe("/admin");
    expect(getDashboardRoute("cliente")).toBe("/client");
    expect(getDashboardRoute("empleado")).toBe("/employee");
  });

  it("assigns distinct UIDs and roles without privilege escalation", () => {
    const client = loginAsDemoRole("cliente");
    expect(client.rol).toBe("cliente");
    expect(client.uid).not.toContain("admin");

    const employee = loginAsDemoRole("empleado");
    expect(employee.rol).toBe("empleado");
    expect(employee.uid).not.toContain("admin");
  });
});
