import type { JcrQueryProps } from "./types";
import type { RenderContext } from "org.jahia.services.render";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import type { TFunction } from "i18next";
import { server } from "@jahia/javascript-modules-library";
import { forSale, sold } from "~/components/Estate/queries";

interface BuildQueryProps {
	luxeQuery: JcrQueryProps;
	t: TFunction;
	server: typeof server;
	currentNode: JCRNodeWrapper;
	renderContext: RenderContext;
}

export const buildQuery = ({
	luxeQuery,
	t,
	server,
	currentNode,
	renderContext,
}: BuildQueryProps) => {
	let warn: string | null = null;
	const asContent = "content";
	// jcr:title is optional on a fresh node — fall back on the display name so
	// warnings never show "undefined" to the contributor
	const queryName = luxeQuery["jcr:title"] || currentNode.getDisplayableName();

	// A fresh node reaches the view before its mandatory fields are filled
	// in: without a type the query would be `SELECT * FROM [undefined]`
	if (!luxeQuery.type) {
		return {
			jcrQuery: null,
			warn: t("query.typeIsMissing", { queryName }) as string,
		};
	}

	const isSold = luxeQuery.type === "luxe:estate" && luxeQuery.status === "sold";
	// What counts for a sale is its date, not when the content was edited
	const criteria = isSold ? "soldOn" : luxeQuery.criteria || "jcr:created";
	const sortDirection = luxeQuery.sortDirection || "desc";
	// Const descendantPath = luxeQuery.startNode?.getPath() || `/sites/${currentNode.getResolveSite().getSiteKey()}`;

	const descendantPath =
		luxeQuery.startNode?.getPath() || `${currentNode.getResolveSite().getPath()}`;

	/**
	 * build Filter based on category
	 */
	const filter =
		luxeQuery.filter?.reduce((condition, categoryNode, index) => {
			// If category is deleted, the filter contains "undefined" for the deleted category
			if (!categoryNode) {
				warn = t("query.catIsMissing", { queryName });
				return condition;
			}

			return `${condition} ${index === 0 ? "" : "OR"} ${asContent}.[j:defaultCategory] = '${categoryNode.getIdentifier()}'`;
		}, "") || "";
	const queryFilter = filter.trim().length > 0 ? `AND (${filter})` : "";

	/**
	 * build Filter based on excludeNodes
	 */
	const excludeNodes =
		luxeQuery.excludeNodes?.reduce((condition, excludeNode, index) => {
			// If excludeNode is deleted, the filter contains "undefined" for the deleted category
			if (!excludeNode) {
				warn = t("query.excludeIsMissing", { queryName });
				return condition;
			}

			const translationNode = excludeNode.getNode(
				`j:translation_${renderContext.getMainResourceLocale().getLanguage()}`,
			);
			const extraLanguageNode = translationNode
				? `AND ${asContent}.[jcr:uuid] <> '${translationNode.getIdentifier()}'`
				: "";
			return `${condition} ${index === 0 ? "" : "OR"} (${asContent}.[jcr:uuid] <> '${excludeNode.getIdentifier()}' ${extraLanguageNode})`;
		}, "") || "";
	const queryExcludeNodes = excludeNodes.trim().length > 0 ? `AND (${excludeNodes})` : "";

	// A sold home stays in the site, but it is not for sale any more
	const queryStatus =
		luxeQuery.type === "luxe:estate" ? `AND ${isSold ? sold(asContent) : forSale(asContent)}` : "";

	const jcrQuery = `SELECT *
                      FROM [${luxeQuery.type}] AS ${asContent}
                      WHERE ISDESCENDANTNODE('${descendantPath}') ${queryFilter} ${queryExcludeNodes} ${queryStatus}
                      ORDER BY ${asContent}.[${criteria}] ${sortDirection}`;

	server.render.addCacheDependency(
		{ flushOnPathMatchingRegexp: `${descendantPath}/.*` },
		renderContext,
	);
	return { jcrQuery, warn };
};
