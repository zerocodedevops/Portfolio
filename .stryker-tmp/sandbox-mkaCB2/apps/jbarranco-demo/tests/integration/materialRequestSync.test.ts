// @ts-nocheck
import { beforeEach, describe, expect, it } from "vitest";
import {
  addDoc,
  collection,
  db,
  getDocs,
  resetDemoEnvironment,
} from "../../src/demo/demoStore";
import { DEMO_EMPLOYEE_UID } from "../../src/demo/demoConstants";

describe("Level 4 & 6 — Integration & API: Material Request Sync", () => {
  beforeEach(() => {
    resetDemoEnvironment();
  });

  it("persists a new material request from employee and makes it queryable", async () => {
    const reqCol = collection(db, "solicitudes_material");
    const before = await getDocs(reqCol);

    await addDoc(reqCol, {
      empleadoId: DEMO_EMPLOYEE_UID,
      empleadoNombre: "Laura Gómez Martín",
      producto: "Fregona Microfibra",
      cantidad: 3,
      estado: "pendiente",
      fechaSolicitud: new Date(),
    });

    const after = await getDocs(reqCol);
    expect(after.docs.length).toBe(before.docs.length + 1);
  });
});
