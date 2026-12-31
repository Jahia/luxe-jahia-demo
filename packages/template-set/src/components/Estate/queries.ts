/** Escapes a value for a JCR-SQL2 string literal. */
const literal = (value: string) => `'${value.replaceAll("'", "''")}'`;

/** Keeps the homes that are still for sale. `estate` is the selector name of the query. */
export const forSale = (estate = "estate") => `${estate}.[soldOn] IS NULL`;

/** The homes for sale of a site, in the given states or regions. Without states, in all of them. */
export const areaQuery = (sitePath: string, states: string[] = []) =>
	`SELECT * FROM [luxe:estate] AS estate WHERE ISDESCENDANTNODE(estate, ${literal(sitePath)}) AND ${forSale()}${
		states.length > 0
			? ` AND (${states.map((state) => `estate.[state] = ${literal(state)}`).join(" OR ")})`
			: ""
	}`;

/** The homes a site sold, the last one first. */
export const recentSalesQuery = (sitePath: string) =>
	`SELECT * FROM [luxe:estate] AS estate WHERE ISDESCENDANTNODE(estate, ${literal(sitePath)}) AND estate.[soldOn] IS NOT NULL ORDER BY estate.[soldOn] DESC`;
