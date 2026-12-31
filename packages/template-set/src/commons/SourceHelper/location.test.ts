import { describe, expect, it } from "vitest";
import { breadcrumb, commonFolder } from "./location";

const agencies = "/sites/luxe/contents/agencies";

describe("commonFolder", () => {
	it("gives the folder of a single node", () => {
		expect(commonFolder([`${agencies}/europe/villa`])).toBe(`${agencies}/europe`);
	});

	it("gives the folder shared by nodes of different folders", () => {
		expect(commonFolder([`${agencies}/europe/villa`, `${agencies}/asia/villa`])).toBe(agencies);
	});

	it("does not take a common prefix of two names for a folder", () => {
		expect(commonFolder([`${agencies}/usa/a`, `${agencies}/usa-east/b`])).toBe(agencies);
	});

	it("gives nothing without a node", () => {
		expect(commonFolder([])).toBe("");
	});
});

describe("breadcrumb", () => {
	it("lists the folders below the site", () => {
		expect(breadcrumb(agencies, "/sites/luxe")).toEqual(["/sites/luxe/contents", agencies]);
	});

	it("gives the site itself when the content is anywhere in it", () => {
		expect(breadcrumb("/sites/luxe", "/sites/luxe")).toEqual(["/sites/luxe"]);
	});

	it("does not take a site for its namesake", () => {
		expect(breadcrumb("/sites/luxe2/contents", "/sites/luxe")).toEqual(["/sites/luxe2/contents"]);
	});
});
