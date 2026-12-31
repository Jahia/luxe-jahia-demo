import { describe, expect, it } from "vitest";
import { summarize } from "./description";

describe("summarize", () => {
	it("keeps a short text whole, without its tags", () => {
		expect(summarize("<p>The living room is a <strong>vault</strong>.</p>")).toBe(
			"The living room is a vault.",
		);
	});

	it("decodes the entities of the rich text editor", () => {
		expect(
			summarize(
				"<p>L&#39;&eacute;t&eacute;&nbsp;&agrave; Gen&egrave;ve &amp; Paris &mdash; 84 m&sup2;</p>",
			),
		).toBe("L'été à Genève & Paris — 84 m²");
	});

	it("decodes ligatures and symbols, and keeps an impossible code as it is", () => {
		expect(summarize("<p>Au c&oelig;ur, Stra&szlig;e, 12&deg; &#9999999;</p>")).toBe(
			"Au cœur, Straße, 12° &#9999999;",
		);
	});

	it("puts a space between two paragraphs", () => {
		expect(summarize("<p>One.</p><p>Two.</p>")).toBe("One. Two.");
	});

	it("cuts a long text between two words", () => {
		const summary = summarize("<p>" + "daylight ".repeat(40) + "</p>");
		expect(summary.length).toBeLessThanOrEqual(156);
		expect(summary).toMatch(/daylight…$/);
	});
});
