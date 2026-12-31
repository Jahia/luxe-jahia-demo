import { useServerContext } from "@jahia/javascript-modules-library";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import { SourceHelper } from "~/commons/SourceHelper";
import type { JcrQueryProps } from "./types";

/** The query in words. Example: "Up to 3 homes, in the category Featured, newest first". */
export const QueryHelper = ({
	query,
	items,
}: {
	query: JcrQueryProps;
	items: JCRNodeWrapper[];
}): JSX.Element | null => {
	const { t } = useTranslation();
	const { renderContext } = useServerContext();
	if (!query.type || !renderContext.isEditMode()) {
		return null;
	}

	const isSold = query.type === "luxe:estate" && query.status === "sold";
	// "luxe:estate" cannot be a key: i18next reads ":" as a namespace
	const type = isSold
		? t("source.type.soldEstate")
		: t(`source.type.${query.type.replace(":", "_")}`, { defaultValue: query.type });
	const max = Number(query.maxItems) || 0;
	const categories = query.filter?.filter(Boolean).map((node) => node.getDisplayableName()) ?? [];
	const criteria = isSold ? "soldOn" : (query.criteria || "jcr:created").replace(":", "_");
	const text = [
		max > 0 ? t("source.query.upTo", { max, type }) : t("source.query.all", { type }),
		categories.length > 0 &&
			t("source.query.category", {
				categories: categories.join(", "),
				interpolation: { escapeValue: false },
			}),
		t(`source.query.order.${criteria}.${query.sortDirection || "desc"}`),
	]
		.filter(Boolean)
		.join(", ");

	return <SourceHelper kind="query" text={text} items={items} folder={query.startNode} />;
};
