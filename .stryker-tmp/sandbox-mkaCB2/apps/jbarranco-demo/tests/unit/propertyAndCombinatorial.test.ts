// @ts-nocheck
import { describe, expect, it } from "vitest";
import { buildLocalAvatarSvg } from "../../src/demo/demoConstants";
import { getDashboardRoute } from "../../src/utils/navigation";
import { DEMO_PRIMARY_CREDENTIALS } from "../../src/demo/demoAuth";
import type { DemoRoleMode } from "../../src/demo/demoTypes";

describe("Level 2 — Property-Based, Boundary & Combinatorial Unit Tests", () => {
  it.each([
    ["", "JB"],
    ["   ", "</svg>"],
    ["A", "A"],
    ["Administrador Empresa", "AE"],
    ["Laura Gómez Martín", "LG"],
    ["C.P. Residencial Monteclaro", "CR"],
  ])("buildLocalAvatarSvg(%j) produces valid SVG with initials %s", (input, expectedInitials) => {
    const svg = buildLocalAvatarSvg(input);
    expect(svg.startsWith("data:image/svg+xml")).toBe(true);
    expect(decodeURIComponent(svg)).toContain(expectedInitials);
  });

  it.each<[DemoRoleMode, string]>([
    ["admin", "/admin"],
    ["cliente", "/client"],
    ["empleado", "/employee"],
  ])("getDashboardRoute(%s) -> %s", (role, expectedRoute) => {
    expect(getDashboardRoute(role)).toBe(expectedRoute);
    expect(DEMO_PRIMARY_CREDENTIALS[role].uid).toBeTruthy();
    expect(DEMO_PRIMARY_CREDENTIALS[role].label).toBeTruthy();
  });
});
