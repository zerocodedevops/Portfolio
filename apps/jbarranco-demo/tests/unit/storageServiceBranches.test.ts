import { describe, expect, it } from "vitest";
import {
  deleteDocument,
  getSignedDocumentUrl,
  listDocumentsByCategory,
  uploadDocument,
} from "../../src/services/storageService";
import { DEMO_PDF_DISABLED_MESSAGE } from "../../src/demo/demoConstants";
import { resetDemoStorage } from "../../src/demo/demoStorage";

describe("storageService & demoStorage — Branch & Error Coverage", () => {
  it("blocks uploadDocument in demo mode with DEMO_PDF_DISABLED_MESSAGE", async () => {
    const pdfFile = new File(["%PDF-1.4"], "test.pdf", { type: "application/pdf" });
    await expect(uploadDocument(pdfFile, "facturas", "demo-client-1")).rejects.toThrow(
      DEMO_PDF_DISABLED_MESSAGE,
    );
  });

  it("returns empty signed URL in demo mode", async () => {
    const url = await getSignedDocumentUrl("facturas/demo-client-1/test.pdf");
    expect(url).toBe("");
  });

  it("lists seeded documents by category and clientId, deletes, and resets", async () => {
    resetDemoStorage();
    const allFacturas = await listDocumentsByCategory("facturas");
    expect(allFacturas.length).toBeGreaterThan(0);
    expect(allFacturas[0].url).toBe("");

    const client1Facturas = await listDocumentsByCategory("facturas", "demo-client-1");
    expect(client1Facturas.length).toBeGreaterThan(0);

    await deleteDocument(client1Facturas[0].path);
    const afterDelete = await listDocumentsByCategory("facturas", "demo-client-1");
    expect(afterDelete.length).toBe(client1Facturas.length - 1);

    resetDemoStorage();
    const afterReset = await listDocumentsByCategory("facturas", "demo-client-1");
    expect(afterReset.length).toBe(client1Facturas.length);
  });
});
