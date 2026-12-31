import {
	getNodesByJCRQuery,
	jahiaComponent,
	Render,
	server,
} from "@jahia/javascript-modules-library";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import { buildQuery } from "./utils";
import type { JcrQueryProps } from "./types";
import { QueryHelper } from "./QueryHelper";
import alert from "~/templates/css/alert.module.css";
import { HeadingSection } from "design-system";
import { useTranslation } from "react-i18next";

jahiaComponent(
	{
		nodeType: "luxe:jcrQuery",
		name: "inline",
		displayName: "Inline Result",
		componentType: "view",
	},
	(
		{
			"jcr:title": title,
			type,
			status,
			criteria,
			sortDirection,
			maxItems,
			startNode,
			excludeNodes,
			filter,
			noResultText,
			"j:subNodesView": subNodeView,
		}: JcrQueryProps,
		{ currentNode, renderContext },
	) => {
		const { t } = useTranslation();
		const { jcrQuery, warn } = buildQuery({
			luxeQuery: {
				"jcr:title": title,
				type,
				status,
				criteria,
				sortDirection,
				startNode,
				filter,
				excludeNodes,
			},
			t,
			server,
			currentNode,
			renderContext,
		});
		const queryContent = jcrQuery
			? getNodesByJCRQuery(currentNode.getSession(), jcrQuery, maxItems || -1)
			: [];

		return (
			<>
				<QueryHelper
					query={{ type, status, criteria, sortDirection, maxItems, startNode, filter }}
					items={queryContent as JCRNodeWrapper[]}
				/>
				{title && <HeadingSection title={title} />}

				{renderContext.isEditMode() && warn && (
					<div className={alert.warning} role="alert">
						{warn}
					</div>
				)}

				{queryContent &&
					queryContent.map((node) => (
						<Render
							key={node.getIdentifier()}
							node={node as JCRNodeWrapper}
							view={subNodeView || "default"}
							readOnly
						/>
					))}
				{(!queryContent || queryContent.length === 0) && renderContext.isEditMode() && (
					<div className={alert.dark} role="alert">
						{t(noResultText || "query.noResult")}
					</div>
				)}
			</>
		);
	},
);
