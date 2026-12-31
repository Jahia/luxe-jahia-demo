import { buildNodeUrl, jahiaComponent } from "@jahia/javascript-modules-library";
import { LuxeImage } from "~/commons/LuxeImage";
import { dependOnReferences } from "~/commons/references";
import classes from "./card.module.css";
import type { ImageLinkProps } from "./types.js";

/** A photo with its title on it. The whole card is the link, when it has a target. */
jahiaComponent(
	{
		nodeType: "jnt:imageReferenceLink",
		name: "card",
		displayName: "Card",
		componentType: "view",
	},
	(
		{
			"jcr:title": title,
			"j:node": image,
			"j:alternateText": alt,
			"j:linknode": linkNode,
			"j:url": url,
			"j:target": target,
		}: ImageLinkProps,
		{ currentNode, renderContext },
	) => {
		dependOnReferences(currentNode, "j:linknode", renderContext);
		const href = linkNode ? buildNodeUrl(linkNode) : url;
		const name = title || linkNode?.getDisplayableName();
		const content = (
			<>
				<LuxeImage
					src={image}
					// The title of the card says it already
					alt={name ? "" : (alt ?? "")}
					className={classes.image}
					sizes={["(max-width: 576px) 100vw", "(max-width: 1320px) 25vw", "320px"]}
				/>
				{name && <strong className={classes.title}>{name}</strong>}
			</>
		);

		return href ? (
			<a className={classes.card} href={href} target={target || undefined}>
				{content}
			</a>
		) : (
			<div className={classes.card}>{content}</div>
		);
	},
);
