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
};

const decode = (text: string) =>
	text
		.replaceAll(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
		.replaceAll(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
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
