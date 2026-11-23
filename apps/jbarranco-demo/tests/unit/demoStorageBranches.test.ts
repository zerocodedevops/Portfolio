import { describe, expect, it } from "vitest";
import supabase, {
  createClient,
  listDemoStoredFiles,
  resetDemoStorage,
} from "../../src/demo/demoStorage";

describe("demoStorage — 100% branch & statement coverage", () => {
  it("supports createClient(), list(), and remove() via supabase storage adapter", async () => {
    resetDemoStorage();
    const client = createClient();
    expect(client).toBe(supabase);

    const bucket = client.storage.from("documentos");
    const uploadRes = await bucket.upload("facturas/f1.pdf", new Blob(["x"], { type: "application/pdf" }));
    expect(uploadRes.error).toBeInstanceOf(Error);

    const signedRes = await bucket.createSignedUrl("facturas/f1.pdf", 60);
    expect(signedRes.data?.signedUrl).toBe("");
    expect(signedRes.error).toBeNull();

    await bucket.upload("contratos/c1.txt", new Blob(["hola"], { type: "text/plain" }));
    const listed = await bucket.list("contratos/");
    expect(listed.error).toBeNull();
    expect(Array.isArray(listed.data)).toBe(true);

    const removed = await bucket.remove(["contratos/c1.txt"]);
    expect(removed.error).toBeNull();
    expect(removed.data).toEqual(["contratos/c1.txt"]);
    expect(listDemoStoredFiles("contratos/")).toHaveLength(0);
  });
});
