import { describe, expect, it } from "vitest";
import { contactSchema } from "../../src/core/forms/contactSchema";

describe("Zero Chaos contact request schema", () => {
  it.each(["integral", "cocina", "baño", "otros"] as const)(
    "accepts a complete request for %s",
    (tipoReforma) => {
      expect(
        contactSchema.safeParse({
          nombre: "Ada Lovelace",
          telefono: "+34 600 123 456",
          tipoReforma,
        }).success,
      ).toBe(true);
    },
  );

  it("accepts the minimum name and phone lengths", () => {
    expect(contactSchema.safeParse({ nombre: "Al", telefono: "123456789", tipoReforma: "integral" }).success)
      .toBe(true);
  });

  const invalidCases = [
    { input: { nombre: "A", telefono: "123456789", tipoReforma: "integral" }, field: "nombre" },
    { input: { nombre: "Ada", telefono: "12345678", tipoReforma: "integral" }, field: "telefono" },
    { input: { nombre: "Ada", telefono: "123456789", tipoReforma: "terraza" }, field: "tipoReforma" },
  ];

  it.each(invalidCases)("rejects an invalid $field field", ({ input, field }) => {
    const result = contactSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues.map((issue) => issue.path[0])).toContain(field);
  });
});
