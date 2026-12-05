import { describe, expect, it } from "vitest";
import { serializeJsonLd } from "../../src/core/seo/jsonLd";

describe("JSON-LD serialization", () => {
  it("escapes less-than characters so values cannot terminate the script element", () => {
    const value = { name: "</script><img src=x onerror=alert(1)>" };
    const serialized = serializeJsonLd(value);

    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized)).toEqual(value);
  });
});
