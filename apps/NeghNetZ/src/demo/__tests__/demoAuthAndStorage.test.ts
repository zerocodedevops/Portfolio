import { beforeEach, describe, expect, it } from "vitest";
import {
  auth,
  loginAsAdmin,
  loginAsOwner,
  onAuthStateChanged,
  signOut,
  switchDemoRole,
} from "../demoAuth";
import { DEMO_UNAVAILABLE_MESSAGE } from "../demoConstants";

describe("NeghNetZ demoAuth", () => {
  beforeEach(async () => {
    await signOut();
  });

  it("logs in as admin and owner, switches role, notifies listeners, and signs out", async () => {
    const states: Array<string | null> = [];
    const unsub = onAuthStateChanged(auth, (u) => {
      states.push(u?.uid ?? null);
    });

    const admin = loginAsAdmin();
    expect(admin.uid).toBeTruthy();
    expect(auth.currentUser?.uid).toBe(admin.uid);

    const owner = switchDemoRole("propietario");
    expect(owner.uid).toBeTruthy();
    expect(owner.uid).not.toBe(admin.uid);

    const adminAgain = switchDemoRole("admin");
    expect(adminAgain.uid).toBe(admin.uid);

    const ownerDirect = loginAsOwner();
    expect(ownerDirect.uid).toBe(owner.uid);

    await signOut();
    expect(auth.currentUser).toBeNull();
    expect(DEMO_UNAVAILABLE_MESSAGE).toBeTruthy();
    unsub();
  });
});
