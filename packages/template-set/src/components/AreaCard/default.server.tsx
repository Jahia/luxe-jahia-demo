import {
	buildNodeUrl,
	getNodesByJCRQuery,
	jahiaComponent,
	server,
} from "@jahia/javascript-modules-library";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import { useTranslation } from "react-i18next";
import { LuxeImage } from "~/commons/LuxeImage";
import { areaQuery } from "~/components/Estate/queries";
import { SourceHelper } from "~/commons/SourceHelper";
import classes from "./default.module.css";
import type { AreaCardProps } from "./types.js";

jahiaComponent(
	{
		componentType: "view",
		nodeType: "luxe:areaCard",
	},
	({ title, image, states, resultsPage }: AreaCardProps, { currentNode, renderContext }) => {
		const { t } = useTranslation();
		const sitePath = renderContext.getSite().getPath();
		// A home that is added, sold or removed changes the count
		server.render.addCacheDependency(
			{ flushOnPathMatchingRegexp: `${sitePath}/contents/agencies/.*` },
			renderContext,
		);
		const stateList = Array.from(states ?? [], String);
		const homes = getNodesByJCRQuery(currentNode.getSession(), areaQuery(sitePath, stateList), -1);
		const count = homes.length;
		const query = stateList.map((state) => `state=${encodeURIComponent(state)}`).join("&");

		return (
			<>
				<SourceHelper kind="query" text={t("source.areaCount")} items={homes as JCRNodeWrapper[]} />
				<a
					className={classes.card}
					href={resultsPage && `${buildNodeUrl(resultsPage)}${query && `?${query}`}`}
				>
					<LuxeImage
						src={image}
						// The title of the card says it already
						alt=""
						className={classes.image}
						sizes={["(max-width: 576px) 100vw", "(max-width: 1320px) 25vw", "320px"]}
					/>
					<span className={classes.text}>
						<strong>{title}</strong>
						<span>{t("area.homes", { count })}</span>
					</span>
				</a>
			</>
		);
	},
);
