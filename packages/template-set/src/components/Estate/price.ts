import type { TFunction } from "i18next";
import { formatSale } from "./sale";
import type { EstateProps } from "./types";

/** What a home costs, or when it was sold: the price of a sale is between the buyer and the seller. */
export const formatPrice = (
	{ price, soldOn }: Pick<EstateProps, "price" | "soldOn">,
	locale: string,
	t: TFunction,
): string | undefined => {
	if (soldOn) {
		return formatSale(soldOn, locale, t);
	}

	return price == null ? undefined : `${price.toLocaleString(locale)} €`;
};
