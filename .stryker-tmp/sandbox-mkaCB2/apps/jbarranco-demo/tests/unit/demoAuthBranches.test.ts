// @ts-nocheck
import { beforeEach, describe, expect, it } from "vitest";
import {
  auth,
  DEMO_PRIMARY_CREDENTIALS,
  loginAsDemoRole,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "../../src/demo/demoAuth";
import { resetDemoEnvironment } from "../../src/demo/demoStore";

describe("Prioridad 1 — Branch Coverage: demoAuth.ts", () => {
  beforeEach(() => {
    resetDemoEnvironment();
  });

  it("signs in with valid demo credentials and rejects invalid ones", async () => {
    const creds = DEMO_PRIMARY_CREDENTIALS.admin;
    const res = await signInWithEmailAndPassword(auth, creds.email, creds.password);
    expect(res.user.email).toBe(creds.email);

    await expect(
      signInWithEmailAndPassword(auth, "wrong@demo.local", "badpass"),
    ).rejects.toThrow();
  });

  it("handles sendPasswordResetEmail for registered and unregistered emails", async () => {
    await expect(
      sendPasswordResetEmail(auth, DEMO_PRIMARY_CREDENTIALS.cliente.email),
    ).resolves.toBeUndefined();

    await expect(
      sendPasswordResetEmail(auth, "nonexistent@demo.local"),
    ).rejects.toThrow();
  });

  it("notifies onAuthStateChanged listeners on login and signOut", async () => {
    const states: Array<string | null> = [];
    const unsub = onAuthStateChanged(auth, (u) => {
      states.push(u ? u.uid : null);
    });

    loginAsDemoRole("empleado");
    await signOut(auth);
    unsub();

    expect(states.length).toBeGreaterThanOrEqual(2);
    expect(states[states.length - 1]).toBeNull();
  });
});
