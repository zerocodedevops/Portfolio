import { describe, expect, it } from "vitest";
import { calculatePricingTotal } from "./PricingConfigurator";

describe("calculatePricingTotal", () => {
	it("sums selected options and ignores unselected or unknown ids without a pack", () => {
		expect(
			calculatePricingTotal(
				{ inicio: true, "seo-google": true, servicios: false, unknown: true },
				null,
			),
		).toBe(550);
		expect(calculatePricingTotal({}, null)).toBe(0);
	});

	it("uses the base price for a selected pack without double charging its included items", () => {
		expect(
			calculatePricingTotal(
				{ inicio: true, servicios: true, ssl: true },
				"basico",
			),
		).toBe(700);
	});

	it("adds selected extras to the pack base price", () => {
		expect(
			calculatePricingTotal(
				{ inicio: true, "seo-google": true, personalizado: true },
				"basico",
			),
		).toBe(1500);
	});

	it("supports the Silver pack and its extras", () => {
		expect(
			calculatePricingTotal(
				{ inicio: true, "seo-google": true, personalizado: true },
				"silver",
			),
		).toBe(1900);
	});
});
