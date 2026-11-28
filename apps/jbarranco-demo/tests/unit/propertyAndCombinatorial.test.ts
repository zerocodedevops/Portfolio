import { describe, expect, it, vi } from "vitest";
import { buildLocalAvatarSvg } from "../../src/demo/demoConstants";
import { getDashboardRoute } from "../../src/utils/navigation";
import { DEMO_PRIMARY_CREDENTIALS } from "../../src/demo/demoAuth";
import type { DemoRoleMode } from "../../src/demo/demoTypes";

describe("Level 2 — Property-Based, Boundary & Combinatorial Unit Tests", () => {
  it.each([
    ["", "JB"],
    ["   ", "</svg>"],
    ["A", "A"],
    ["Alberto", ">AL<"],
    ["  Ana  ", ">AN<"],
    ["Ana   López", ">AL<"],
    ["Administrador Empresa", "AE"],
    ["Laura Gómez Martín", "LG"],
    ["C.P. Residencial Monteclaro", "CR"],
  ])("buildLocalAvatarSvg(%j) produces valid SVG with initials %s", (input, expectedInitials) => {
    const svg = buildLocalAvatarSvg(input);
    expect(svg.startsWith("data:image/svg+xml")).toBe(true);
    const decoded = decodeURIComponent(svg);
    expect(decoded).toContain(expectedInitials);
    expect(decoded).toContain('fill="#003366"');
    expect(decoded).toContain('fill="#ffffff"');
    // Verify cache returns identical reference/value
    expect(buildLocalAvatarSvg(input)).toBe(svg);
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
    it("caches generated SVG data URI without re-encoding on repeated identical calls", () => {
        const encodeSpy = vi.spyOn(globalThis, "encodeURIComponent");
        const uniqueName = `CacheTest-${Date.now()}`;
        const first = buildLocalAvatarSvg(uniqueName);
        const callsAfterFirst = encodeSpy.mock.calls.length;
        const second = buildLocalAvatarSvg(uniqueName);
        expect(second).toBe(first);
        expect(encodeSpy.mock.calls.length).toBe(callsAfterFirst);
        encodeSpy.mockRestore();
    });
});
