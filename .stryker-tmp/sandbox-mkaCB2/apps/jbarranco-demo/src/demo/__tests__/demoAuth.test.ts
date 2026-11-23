// @ts-nocheck
import { describe, expect, it } from "vitest";
import { DEMO_PRIMARY_CREDENTIALS } from "../demoAuth";
import { buildLocalAvatarSvg } from "../demoConstants";
import { getDashboardRoute } from "../../utils/navigation";

describe("demoAuth & branding forensic checks", () => {
  it("uses Administrador Empresa instead of Carlos Mendoza for admin profile", () => {
    expect(DEMO_PRIMARY_CREDENTIALS.admin.label).toBe("Administrador Empresa");
    expect(DEMO_PRIMARY_CREDENTIALS.admin.label).not.toContain("Carlos Mendoza");
  });

  it("generates deterministic local SVG avatars with correct initials", () => {
    const adminSvg = buildLocalAvatarSvg("Administrador Empresa");
    expect(adminSvg.startsWith("data:image/svg+xml")).toBe(true);
    expect(decodeURIComponent(adminSvg)).toContain("AE");

    const clientSvg = buildLocalAvatarSvg("C.P. Residencial Monteclaro");
    expect(clientSvg.startsWith("data:image/svg+xml")).toBe(true);
  });

  it("maps each role to its exact dashboard route", () => {
    expect(getDashboardRoute("admin")).toBe("/admin");
    expect(getDashboardRoute("cliente")).toBe("/client");
    expect(getDashboardRoute("empleado")).toBe("/employee");
  });
});
