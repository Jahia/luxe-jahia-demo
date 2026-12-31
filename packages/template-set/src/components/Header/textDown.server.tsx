import { jahiaComponent } from "@jahia/javascript-modules-library";
import { Figure, Row } from "design-system";
import type { HeaderProps } from "./types";
import classes from "./textDown.module.css";
import { LuxeImage } from "~/commons/LuxeImage";
import { SourceHelper } from "~/commons/SourceHelper";
import { dependOnReferences } from "~/commons/references";
import { CTA } from "~/mixins/CTA";
import { FeaturedEstate } from "./FeaturedEstate";
import { useTranslation } from "react-i18next";

jahiaComponent(
	{
		nodeType: "luxe:header",
		name: "textDown",
		displayName: "Image & Text Down",
		componentType: "view",
	},
	(
		{ title, subtitle, image: imageNode, featuredEstate, ...props }: HeaderProps,
		{ currentNode, renderContext },
	) => {
		const { t } = useTranslation();
		dependOnReferences(currentNode, "featuredEstate", renderContext);
		const hasCta = props.ctaType && props.ctaType !== "none";

		return (
			<header className={classes.header}>
				{featuredEstate && (
					<SourceHelper
						kind="reference"
						text={t("source.featuredEstate")}
						items={[featuredEstate]}
					/>
				)}
				{imageNode && (
					<Row>
						<Figure layout="imgFull">
							<LuxeImage
								src={imageNode}
								alt={t("alt.hero", { title })}
								className={classes.image}
								sizes={["(max-width: 1320px) 100vw", "1320px"]}
								// Above the fold: the LCP candidate
								loading="eager"
								fetchPriority="high"
							/>
						</Figure>
					</Row>
				)}
				<Row component="hgroup">
					<h1 className={classes.title}>{title}</h1>
					<p className={classes.hp}>{subtitle}</p>
				</Row>
				{(featuredEstate || hasCta) && (
					<Row>
						<div className={classes.details}>
							{featuredEstate && <FeaturedEstate estate={featuredEstate} />}
							{/* ctaType is undefined on content predating the CTA mixin */}
							{props.ctaType && props.ctaType !== "none" && (
								<CTA {...props} className={classes.cta} />
							)}
						</div>
					</Row>
				)}
			</header>
		);
	},
);
