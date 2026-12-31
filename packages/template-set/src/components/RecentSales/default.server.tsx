import {
	getNodesByJCRQuery,
	jahiaComponent,
	Render,
	server,
} from "@jahia/javascript-modules-library";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import { Col, HeadingSection, Row } from "design-system";
import { useTranslation } from "react-i18next";
import { recentSalesQuery } from "~/components/Estate/queries";
import alert from "~/templates/css/alert.module.css";
import classes from "./default.module.css";
import type { RecentSalesProps } from "./types.js";

jahiaComponent(
	{
		componentType: "view",
		nodeType: "luxe:recentSales",
	},
	({ "jcr:title": title, maxItems }: RecentSalesProps, { currentNode, renderContext }) => {
		const { t } = useTranslation();
		const sitePath = renderContext.getSite().getPath();
		server.render.addCacheDependency(
			{ flushOnPathMatchingRegexp: `${sitePath}/contents/agencies/.*` },
			renderContext,
		);
		const homes = getNodesByJCRQuery(
			currentNode.getSession(),
			recentSalesQuery(sitePath),
			Number(maxItems) || 3,
		);

		if (homes.length === 0) {
			return renderContext.isEditMode() ? (
				<div className={alert.dark} role="alert">
					{t("recentSales.empty")}
				</div>
			) : null;
		}

		return (
			<>
				{title && <HeadingSection title={title} />}
				<Row className={classes.homes}>
					{homes.map((home) => (
						<Col key={home.getIdentifier()}>
							<Render node={home as JCRNodeWrapper} readOnly />
						</Col>
					))}
				</Row>
			</>
		);
	},
);
