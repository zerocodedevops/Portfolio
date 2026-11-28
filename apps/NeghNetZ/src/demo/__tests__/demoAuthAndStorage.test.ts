import { beforeEach, describe, expect, it } from "vitest";
import { collection, db, doc, getDocs, resetDemoStore, setDoc } from "../demoStore";
import { DEMO_ADMIN_UID } from "../demoConstants";
import {
  auth,
  getDemoRoleMode,
  getDemoUser,
  loginAsAdmin,
  loginAsBoardExecutive,
  loginAsOwner,
  onAuthStateChanged,
  signOut,
  switchDemoRole,
} from "../demoAuth";
import { DEMO_UNAVAILABLE_MESSAGE } from "../demoConstants";

describe("NeghNetZ demoAuth", () => {
  beforeEach(async () => {
    await signOut();
    resetDemoStore();
  });

  it("logs in as admin and owner, switches role, notifies listeners, and signs out", async () => {
    const states: Array<string | null> = [];
    const unsub = onAuthStateChanged(auth, (u) => {
      states.push(u?.uid ?? null);
    });

    const admin = loginAsAdmin();
    expect(admin.uid).toBeTruthy();
    expect(auth.currentUser?.uid).toBe(admin.uid);
    expect(getDemoUser()?.uid).toBe(admin.uid);
    expect(getDemoRoleMode()).toBe("admin");

    const owner = switchDemoRole("propietario");
    expect(owner.uid).toBeTruthy();
    expect(owner.uid).not.toBe(admin.uid);

    const adminAgain = switchDemoRole("admin");
    expect(adminAgain.uid).toBe(admin.uid);

    const ownerDirect = loginAsOwner();
    expect(ownerDirect.uid).toBe(owner.uid);
    expect(getDemoRoleMode()).toBe("propietario");

    await signOut();
    expect(auth.currentUser).toBeNull();
    expect(getDemoUser()).toBeNull();
    expect(getDemoRoleMode()).toBeNull();
    const stateCountAfterUnsubscribe = states.length;
    expect(DEMO_UNAVAILABLE_MESSAGE).toBeTruthy();
    unsub();
    loginAsOwner();
    expect(states).toHaveLength(stateCountAfterUnsubscribe);
  });

  it("uses a seeded, active board executive for the administration demo entry", async () => {
    const executive = await loginAsBoardExecutive();
    expect(executive.email).toBe('vecino.portal1.1a@neighnet.com');
    expect(executive.displayName).toBeTruthy();
    expect(auth.currentUser?.uid).toBe(executive.uid);
  });

  it("falls back to the fixed demo administrator when no active board executive exists", async () => {
    const residents = await getDocs(collection(db, "vecinos"));
    for (const resident of residents.docs) {
      if (["Presidente", "Vicepresidente"].includes(String(resident.get("cargo")))) {
        await setDoc(doc(db, "vecinos", resident.id), { ...resident.data(), activo: false });
      }
    }

    const fallback = await loginAsBoardExecutive();

    expect(fallback.uid).toBe(DEMO_ADMIN_UID);
    expect(fallback.email).toBe("vecino.portal1.1a@neighnet.com");
    expect(auth.currentUser?.uid).toBe(fallback.uid);
  });
});
