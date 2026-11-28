import { beforeEach, describe, expect, it } from "vitest";
import {
  auth,
  createUserWithEmailAndPassword,
  DEMO_PRIMARY_CREDENTIALS,
  EmailAuthProvider,
  getApp,
  getApps,
  getAuth,
  getDemoRoleMode,
  getDemoUser,
  GoogleAuthProvider,
  initializeApp,
  loginAsDemoRole,
  onAuthStateChanged,
  reauthenticateWithCredential,
  resetDemoAuth,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateEmail,
  updatePassword,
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

  it("validates registration and keeps admin session when authAdmin uses a secondary app", async () => {
    loginAsDemoRole("admin");
    expect(getDemoRoleMode()).toBe("admin");
    const secondaryAuth = getAuth(initializeApp({}, "SecondaryAppForUserCreation"));

    await expect(createUserWithEmailAndPassword(secondaryAuth, "invalid", "password123"))
      .rejects.toMatchObject({ code: "auth/invalid-email" });
    await expect(createUserWithEmailAndPassword(secondaryAuth, "new@demo.local", "123"))
      .rejects.toMatchObject({ code: "auth/weak-password" });
    await expect(createUserWithEmailAndPassword(secondaryAuth, "admin@jbarranco-demo.local", "password123"))
      .rejects.toMatchObject({ code: "auth/email-already-in-use" });

    const created = await createUserWithEmailAndPassword(
      secondaryAuth,
      "  nueva.empleada@demo.local  ",
      "password123",
    );
    expect(created.user.email).toBe("nueva.empleada@demo.local");
    expect(created.user.rol).toBe("empleado");
    expect(getDemoRoleMode()).toBe("admin");
    expect(getDemoUser()?.uid).toBe(DEMO_PRIMARY_CREDENTIALS.admin.uid);

    const primaryAuth = getAuth();
    const createdPrimary = await createUserWithEmailAndPassword(
      primaryAuth,
      "nuevo.cliente@demo.local",
      "password123",
    );
    expect(createdPrimary.user.rol).toBe("cliente");
    expect(getDemoUser()?.uid).toBe(createdPrimary.user.uid);
    resetDemoAuth();
  });

  it("reauthenticates and updates account credentials with the active user's email", async () => {
    const user = await signInWithEmailAndPassword(
      auth,
      DEMO_PRIMARY_CREDENTIALS.admin.email,
      DEMO_PRIMARY_CREDENTIALS.admin.password,
    ).then(({ user: signedIn }) => signedIn);
    const validCredential = EmailAuthProvider.credential(user.email!, DEMO_PRIMARY_CREDENTIALS.admin.password);

    await expect(reauthenticateWithCredential(user, validCredential)).resolves.toMatchObject({ user });
    await expect(
      reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, "wrong")),
    ).rejects.toMatchObject({ code: "auth/wrong-password" });
    await expect(updatePassword(user, "123")).rejects.toMatchObject({ code: "auth/weak-password" });

    await updatePassword(user, "NewSecurePassword2026!");
    await expect(
      signInWithEmailAndPassword(auth, user.email!, DEMO_PRIMARY_CREDENTIALS.admin.password),
    ).rejects.toMatchObject({ code: "auth/wrong-password" });
    await expect(signInWithEmailAndPassword(auth, user.email!, "NewSecurePassword2026!")).resolves.toMatchObject({
      user: { uid: user.uid },
    });

    await expect(updateEmail(user, "not-an-email")).rejects.toMatchObject({ code: "auth/invalid-email" });
    await updateEmail(user, "  admin-renamed@demo.local  ");
    await expect(
      signInWithEmailAndPassword(auth, "admin-renamed@demo.local", "NewSecurePassword2026!"),
    ).resolves.toMatchObject({ user: { uid: user.uid, email: "admin-renamed@demo.local" } });
    resetDemoAuth();
  });

  it("uses the active demo role for provider sign-in and protects admin session from secondary sign-out", async () => {
    const app = initializeApp({ projectId: "demo" }, "SecondaryAppForUserCreation");
    expect(getApp(app.name)).toBe(app);
    expect(getApp("missing-app").name).toBe("missing-app");
    expect(getApps()).toContain(app);

    loginAsDemoRole("empleado");
    const employeePopup = await signInWithPopup(auth, { providerId: "google.com" });
    expect(employeePopup.user.rol).toBe("empleado");
    expect(new GoogleAuthProvider().providerId).toBe("google.com");

    const secondaryAuth = getAuth(app);
    loginAsDemoRole("admin");
    await signOut(secondaryAuth);
    expect(getDemoRoleMode()).toBe("admin");
    expect(getDemoUser()?.uid).toBe(DEMO_PRIMARY_CREDENTIALS.admin.uid);

    resetDemoAuth();
    const defaultPopup = await signInWithPopup(auth, {});
    expect(defaultPopup.user.rol).toBe("cliente");
    resetDemoAuth();
  });
});
