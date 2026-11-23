// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";

const {
  mockOnAuthStateChanged,
  mockSignInWithEmailAndPassword,
  mockFirebaseSignOut,
  mockGetDoc,
  mockGetDocs,
  mockDoc,
  mockCollection,
  mockQuery,
  mockWhere,
} = vi.hoisted(() => ({
  mockOnAuthStateChanged: vi.fn(),
  mockSignInWithEmailAndPassword: vi.fn(),
  mockFirebaseSignOut: vi.fn(),
  mockGetDoc: vi.fn(),
  mockGetDocs: vi.fn(),
  mockDoc: vi.fn((_db, col, id) => ({ col, id })),
  mockCollection: vi.fn((_db, col) => ({ col })),
  mockQuery: vi.fn((...args) => ({ args })),
  mockWhere: vi.fn((f, op, v) => ({ f, op, v })),
}));

vi.mock("firebase/auth", () => ({
  onAuthStateChanged: mockOnAuthStateChanged,
  signInWithEmailAndPassword: mockSignInWithEmailAndPassword,
  signOut: mockFirebaseSignOut,
}));

vi.mock("firebase/firestore", () => ({
  collection: mockCollection,
  doc: mockDoc,
  getDoc: mockGetDoc,
  getDocs: mockGetDocs,
  query: mockQuery,
  where: mockWhere,
}));

vi.mock("../../src/firebase/config", () => ({
  auth: { _mockAuth: true },
  db: { _mockDb: true },
}));

import { AuthProvider, useAuth } from "../../src/context/AuthContext";

function AuthProbe() {
  const { user, userRole, loading, signIn, signOut } = useAuth();
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="uid">{user?.uid ?? "none"}</span>
      <span data-testid="role">{userRole ?? "none"}</span>
      <span data-testid="firestoreId">{user?.firestoreId ?? "none"}</span>
      <button onClick={() => signIn("a@b.com", "123456")}>signin</button>
      <button onClick={() => signOut()}>signout</button>
    </div>
  );
}

describe("AuthContext — exhaustive branch coverage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFirebaseSignOut.mockResolvedValue(undefined);
    mockSignInWithEmailAndPassword.mockResolvedValue({ user: { uid: "u1" } });
  });

  it("throws when useAuth is called outside AuthProvider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<AuthProbe />)).toThrow(
      "useAuth must be used within an AuthProvider",
    );
    spy.mockRestore();
  });

  it("handles null firebaseUser and unsubscribes on unmount", async () => {
    const unsub = vi.fn();
    mockOnAuthStateChanged.mockImplementation((_auth, cb) => {
      cb(null);
      return unsub;
    });

    const { unmount } = render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByTestId("loading").textContent).toBe("false"));
    expect(screen.getByTestId("uid").textContent).toBe("none");
    expect(screen.getByTestId("role").textContent).toBe("none");

    unmount();
    expect(unsub).toHaveBeenCalledTimes(1);
  });

  it("resolves user from 'usuarios' by UID (valid role and invalid role)", async () => {
    let authCb: (u: any) => Promise<void> = async () => {};
    mockOnAuthStateChanged.mockImplementation((_auth, cb) => {
      authCb = cb;
      return vi.fn();
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );

    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ rol: "admin", nombre: "Admin" }),
    });
    await act(async () => {
      await authCb({ uid: "u-admin", email: "admin@demo.local" });
    });
    expect(screen.getByTestId("role").textContent).toBe("admin");

    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ rol: "desconocido" }),
    });
    await act(async () => {
      await authCb({ uid: "u-bad-role", email: "bad@demo.local" });
    });
    expect(screen.getByTestId("role").textContent).toBe("none");
  });

  it("resolves user from 'empleados' by UID, then fallback by EMAIL", async () => {
    let authCb: (u: any) => Promise<void> = async () => {};
    mockOnAuthStateChanged.mockImplementation((_auth, cb) => {
      authCb = cb;
      return vi.fn();
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );

    // 1. empleados by UID
    mockGetDoc
      .mockResolvedValueOnce({ exists: () => false }) // usuarios
      .mockResolvedValueOnce({ exists: () => true, data: () => ({ nombre: "Laura" }) }); // empleados
    await act(async () => {
      await authCb({ uid: "emp-1", email: "laura@demo.local" });
    });
    expect(screen.getByTestId("role").textContent).toBe("empleado");

    // 2. empleados fallback by EMAIL
    mockGetDoc
      .mockResolvedValueOnce({ exists: () => false }) // usuarios
      .mockResolvedValueOnce({ exists: () => false }); // empleados
    mockGetDocs.mockResolvedValueOnce({
      empty: false,
      docs: [{ id: "emp-fs-1", data: () => ({ nombre: "Laura Email" }) }],
    });
    await act(async () => {
      await authCb({ uid: "emp-2", email: "laura@demo.local" });
    });
    expect(screen.getByTestId("role").textContent).toBe("empleado");
    expect(screen.getByTestId("firestoreId").textContent).toBe("emp-fs-1");
  });

  it("resolves user from 'clientes' by UID, then fallback by EMAIL, and signs out if not found", async () => {
    let authCb: (u: any) => Promise<void> = async () => {};
    mockOnAuthStateChanged.mockImplementation((_auth, cb) => {
      authCb = cb;
      return vi.fn();
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );

    // 1. clientes by UID
    mockGetDoc
      .mockResolvedValueOnce({ exists: () => false }) // usuarios
      .mockResolvedValueOnce({ exists: () => false }) // empleados
      .mockResolvedValueOnce({ exists: () => true, data: () => ({ nombre: "Monteclaro" }) }); // clientes
    mockGetDocs.mockResolvedValueOnce({ empty: true, docs: [] }); // empleados email

    await act(async () => {
      await authCb({ uid: "cli-1", email: "cli@demo.local" });
    });
    expect(screen.getByTestId("role").textContent).toBe("cliente");

    // 2. clientes fallback by EMAIL
    mockGetDoc
      .mockResolvedValueOnce({ exists: () => false })
      .mockResolvedValueOnce({ exists: () => false })
      .mockResolvedValueOnce({ exists: () => false });
    mockGetDocs
      .mockResolvedValueOnce({ empty: true, docs: [] }) // empleados email
      .mockResolvedValueOnce({
        empty: false,
        docs: [{ id: "cli-fs-1", data: () => ({ nombre: "Cli Email" }) }],
      }); // clientes email

    await act(async () => {
      await authCb({ uid: "cli-2", email: "cli@demo.local" });
    });
    expect(screen.getByTestId("role").textContent).toBe("cliente");
    expect(screen.getByTestId("firestoreId").textContent).toBe("cli-fs-1");

    // 3. Not found anywhere -> signs out
    mockGetDoc.mockRejectedValue(new Error("boom"));
    mockGetDocs.mockRejectedValue(new Error("boom"));
    await act(async () => {
      await authCb({ uid: "ghost", email: "ghost@demo.local" });
    });
    expect(mockFirebaseSignOut).toHaveBeenCalled();
    expect(screen.getByTestId("uid").textContent).toBe("none");
  });

  it("exposes signIn and signOut callbacks", async () => {
    mockOnAuthStateChanged.mockImplementation((_auth, cb) => {
      cb(null);
      return vi.fn();
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );

    await act(async () => {
      screen.getByText("signin").click();
      screen.getByText("signout").click();
    });

    expect(mockSignInWithEmailAndPassword).toHaveBeenCalledWith(
      expect.anything(),
      "a@b.com",
      "123456",
    );
    expect(mockFirebaseSignOut).toHaveBeenCalled();
  });
});
