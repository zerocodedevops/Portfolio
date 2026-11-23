// @ts-nocheck
import { beforeEach, describe, expect, it } from "vitest";
import { loginAsDemoRole } from "../../src/demo/demoAuth";
import {
  addDoc,
  collection,
  db,
  getDocs,
  resetDemoEnvironment,
  updateDoc,
  doc,
} from "../../src/demo/demoStore";
import { DEMO_EMPLOYEE_UID } from "../../src/demo/demoConstants";

describe("Level 7 — System Testing: End-to-End Multi-Role Business Flow", () => {
  beforeEach(() => {
    resetDemoEnvironment();
  });

  it("executes a full business cycle across Employee -> Admin -> Reset", async () => {
    // 1. Employee logs in and submits a material request
    const emp = loginAsDemoRole("empleado");
    expect(emp.rol).toBe("empleado");

    const reqCol = collection(db, "solicitudes_material");
    const created = await addDoc(reqCol, {
      empleadoId: DEMO_EMPLOYEE_UID,
      empleadoNombre: emp.displayName,
      producto: "Guantes Nitrilo M",
      cantidad: 5,
      estado: "pendiente",
      fechaSolicitud: new Date(),
    });

    // 2. Admin logs in, sees the request, and approves it
    const admin = loginAsDemoRole("admin");
    expect(admin.rol).toBe("admin");
    expect(admin.displayName).toBe("Administrador Empresa");

    await updateDoc(doc(db, "solicitudes_material", created.id), {
      estado: "aprobada",
    });

    const snap = await getDocs(reqCol);
    const updated = snap.docs.find((d) => d.id === created.id);
    expect(updated?.data().estado).toBe("aprobada");

    // 3. Reset restores clean initial state
    resetDemoEnvironment();
    const afterReset = await getDocs(reqCol);
    expect(afterReset.docs.find((d) => d.id === created.id)).toBeUndefined();
  });
});
