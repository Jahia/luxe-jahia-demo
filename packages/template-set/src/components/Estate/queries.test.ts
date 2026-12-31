import { describe, expect, it } from "vitest";
import { areaQuery, forSale, recentSalesQuery } from "./queries";

describe("estate queries", () => {
	it("leaves the sold homes out of an area", () => {
		expect(areaQuery("/sites/luxe", ["New York"])).toContain(forSale());
	});

	it("accepts several states, and a quote in their name", () => {
		expect(areaQuery("/sites/luxe", ["Bali", "Val d'Isère"])).toContain(
			"(estate.[state] = 'Bali' OR estate.[state] = 'Val d''Isère')",
		);
	});

	it("filters on no state when there is none", () => {
		expect(areaQuery("/sites/luxe")).not.toContain("[state]");
	});

	it("lists the last sale first", () => {
		expect(recentSalesQuery("/sites/luxe")).toMatch(/soldOn\] IS NOT NULL ORDER BY .*DESC$/);
	});
});
