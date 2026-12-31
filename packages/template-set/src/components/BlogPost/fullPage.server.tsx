import { jahiaComponent, Render } from "@jahia/javascript-modules-library";
import type { BlogPostProps } from "./types.js";
import classes from "./fullPage.module.css";
import { Col, Figure, HeadingSection, Row, Section } from "design-system";
import { LuxeImage } from "~/commons/LuxeImage";
import { dependOnReferences } from "~/commons/references";
import { SourceHelper } from "~/commons/SourceHelper";
import { useTranslation } from "react-i18next";

/* eslint-disable @eslint-react/dom/no-dangerously-set-innerhtml */
jahiaComponent(
	{
		nodeType: "luxe:blogPost",
		name: "fullPage",
		displayName: "Full Page",
		componentType: "view",
	},
	(
		{
			title,
			subtitle,
			"image": imageNode,
			body,
			"date": stringDate,
			"j:defaultCategory": categories,
			relatedBlogPosts,
			estatesTitle,
			relatedEstates,
		}: BlogPostProps,
		{ currentNode, renderContext },
	) => {
		const { t } = useTranslation();

		// Guard against a missing or invalid date: new Date(undefined) is an
		// Invalid Date and toISOString() would throw a RangeError
		const date = stringDate ? new Date(stringDate) : undefined;
		const formatedDate =
			date && !Number.isNaN(date.getTime())
				? date.toLocaleDateString(currentNode.getLanguage(), {
						// Weekday: 'long',
						year: "numeric",
						month: "long",
						day: "numeric",
					})
				: null;

		dependOnReferences(currentNode, "relatedBlogPosts", renderContext);
		dependOnReferences(currentNode, "relatedEstates", renderContext);
		// A deleted reference leaves a null entry in weakreference arrays
		const related = relatedBlogPosts?.filter(Boolean).slice(0, 3) ?? [];
		const estates = (relatedEstates?.filter(Boolean) ?? [])
			.filter((estate) => !estate.hasProperty("soldOn"))
			.slice(0, 3);

		return (
			<>
				<article>
					<header className={classes.header}>
						<Row>
							<Figure layout="imgFull">
								<LuxeImage
									src={imageNode}
									alt={t("alt.blog", { blog: title })}
									sizes={["(max-width: 1320px) 100vw", "1320px"]}
									// Above the fold: the LCP candidate
									loading="eager"
									fetchPriority="high"
								/>
							</Figure>
						</Row>
						<Row component="hgroup">
							{formatedDate && date && <time dateTime={date.toISOString()}>{formatedDate}</time>}
							<h1 className={classes.title}>{title}</h1>
							{subtitle && <p className={classes.hp}>{subtitle}</p>}
						</Row>
					</header>
					<Section>
						<Row
							className={classes.richtext}
							dangerouslySetInnerHTML={{
								__html: body ?? "",
							}}
						/>
						{categories && (
							<div className={classes.category}>
								{categories.filter(Boolean).map((node) => (
									<Render key={node.getIdentifier()} node={node} view="badge" readOnly />
								))}
							</div>
						)}
					</Section>
				</article>
				{estates.length > 0 && (
					<Section>
						<SourceHelper kind="reference" text={t("source.relatedEstates")} items={estates} />
						<HeadingSection title={estatesTitle || t("section.heading.relatedEstates")} />
						<Row className={classes.rowRelatedBlogPosts}>
							{estates.map((node) => (
								<Col key={node.getIdentifier()}>
									<Render node={node} readOnly />
								</Col>
							))}
						</Row>
					</Section>
				)}
				{related.length > 0 && (
					<Section>
						<SourceHelper kind="reference" text={t("source.relatedPosts")} items={related} />
						<HeadingSection title={t("section.heading.relatedBlogPosts")} />
						<Row className={classes.rowRelatedBlogPosts}>
							{related.map((node) => {
								return (
									<Col key={node.getIdentifier()}>
										<Render node={node} view="card" readOnly />
									</Col>
								);
							})}
						</Row>
					</Section>
				)}
			</>
		);
	},
);
