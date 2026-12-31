import type { TFunction } from "i18next";

/** When a home was sold. Example: "Sold in November 2026". */
export const formatSale = (soldOn: string, locale: string, t: TFunction) => {
	const date = new Date(soldOn);
	return Number.isNaN(date.getTime())
		? t("estate.sold")
		: t("estate.soldIn", {
				date: date.toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" }),
			});
};
