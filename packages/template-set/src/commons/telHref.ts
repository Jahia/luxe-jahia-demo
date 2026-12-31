/** The link that calls a number. Spaces are not allowed in it. */
export const telHref = (phone: string) => `tel:${phone.replaceAll(" ", "")}`;
