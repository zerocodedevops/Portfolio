import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
	it("joins strings, conditionals, arrays and object flags with clsx semantics", () => {
		expect(
			cn(
				"base",
				["responsive", false],
				{ active: true, hidden: false },
				0,
				null,
			),
		).toBe("base responsive active");
	});

	it("returns an empty class string when every value is falsy", () => {
		expect(cn(false, null, undefined, 0, "")).toBe("");
	});
});
