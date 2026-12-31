import { buildNodeUrl, server, useServerContext } from "@jahia/javascript-modules-library";
import type { JCRNodeWrapper } from "org.jahia.services.content";

/* Type when `ctaType` is not set to `none`. */
type DefinedCTAProps =
	| {
			"ctaType": "internal";
			"j:linknode"?: JCRNodeWrapper;
			"j:url"?: never; // Can never be set when `ctaType` is external
			"j:linkTitle"?: never;
			"ctaLabel"?: string;
	  }
	| {
			"ctaType": "external";
			"j:linknode"?: never;
			"j:url"?: string;
			"j:linkTitle"?: string;
			"ctaLabel"?: string;
	  };

/** Props created by the `luxemix:cta` mixin. */
export type CTAProps = { ctaType: "none" } | DefinedCTAProps;

/** Renders a Call to Action (CTA) link. It renders nothing without a target or a label. */
export function CTA({ className, ...cta }: DefinedCTAProps & { className?: string }) {
	const { renderContext } = useServerContext();
	const linkNode = cta.ctaType === "internal" ? cta["j:linknode"] : undefined;
	if (linkNode) {
		// The cached fragment reads the linked page's title and URL: flush it
		// when that page changes (rename, move, title edit).
		server.render.addCacheDependency({ node: linkNode }, renderContext);
	}
	const href = linkNode ? buildNodeUrl(linkNode) : cta["j:url"];
	const label = cta.ctaLabel || linkNode?.getPropertyAsString("jcr:title");
	if (!href || !label) {
		return null;
	}

	return (
		<a className={className} href={href} title={cta["j:linkTitle"]}>
			{label}
		</a>
	);
}
