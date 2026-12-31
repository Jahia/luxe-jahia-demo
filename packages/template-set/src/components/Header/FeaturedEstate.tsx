import {
	buildNodeUrl,
	getNodeProps,
	server,
	useServerContext,
} from "@jahia/javascript-modules-library";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import { formatPrice } from "~/components/Estate/price";
import type { EstateProps } from "~/components/Estate/types";
import classes from "./FeaturedEstate.module.css";

/** The home in the photo of a header: its name, linked to its page, and its price. */
export const FeaturedEstate = ({ estate }: { estate: JCRNodeWrapper }): JSX.Element => {
	const { renderContext, currentResource } = useServerContext();
	const { t } = useTranslation();
	server.render.addCacheDependency({ node: estate }, renderContext);
	const { title, price, soldOn } = getNodeProps(estate, [
		"title",
		"price",
		"soldOn",
	]) as EstateProps;
	const footer = formatPrice({ price, soldOn }, currentResource.getLocale().getLanguage(), t);

	return (
		<p className={classes.featured}>
			<a href={buildNodeUrl(estate)}>{title ?? estate.getDisplayableName()}</a>
			{footer && <span>{footer}</span>}
		</p>
	);
};
