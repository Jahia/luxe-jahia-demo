const MAX_LENGTH = 155;

const entities: Record<string, string> = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: '"',
	apos: "'",
	nbsp: " ",
	rsquo: "’",
	lsquo: "‘",
	ldquo: "“",
	rdquo: "”",
	ndash: "–",
	mdash: "—",
	hellip: "…",
	euro: "€",
	sup2: "²",
	laquo: "«",
	raquo: "»",
	oelig: "œ",
	OElig: "Œ",
	aelig: "æ",
	AElig: "Æ",
	szlig: "ß",
	aring: "å",
	oslash: "ø",
	deg: "°",
	sup3: "³",
	iquest: "¿",
	iexcl: "¡",
};

/** The character of a numeric entity, or the entity itself when no character has this code. */
const character = (entity: string, code: number) =>
	code <= 0x10_ff_ff ? String.fromCodePoint(code) : entity;

const decode = (text: string) =>
	text
		.replaceAll(/&#(\d+);/g, (entity, code) => character(entity, Number(code)))
		.replaceAll(/&#x([\da-f]+);/gi, (entity, code) => character(entity, Number.parseInt(code, 16)))
		.replaceAll(/&([a-z]+)(?:grave|acute|circ|uml|cedil|tilde);/gi, (entity) => {
			const [, letter, accent] = /&([a-z])([a-z]+);/i.exec(entity)!;
			const mark = {
				grave: "\u0300",
				acute: "\u0301",
				circ: "\u0302",
				tilde: "\u0303",
				uml: "\u0308",
				cedil: "\u0327",
			}[accent];
			return mark ? `${letter}${mark}`.normalize("NFC") : entity;
		})
		.replaceAll(/&([a-z]+\d?);/gi, (entity, name) => entities[name] ?? entity);

/** The start of a rich text in one line of plain text, cut between two words. */
export const summarize = (html: string): string => {
	const text = decode(html.replaceAll(/<[^>]*>/g, " "))
		.replaceAll(/\s+/g, " ")
		.replaceAll(/ ([.,])/g, "$1")
		.trim();
	if (text.length <= MAX_LENGTH) {
		return text;
	}

	const cut = text.slice(0, MAX_LENGTH);
	return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–—-]+$/, "")}…`;
};
