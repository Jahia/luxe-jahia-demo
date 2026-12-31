import type { JCRNodeWrapper } from "org.jahia.services.content";

/** Props of `jnt:imageReferenceLink`, a type of Jahia. All are optional at runtime. */
export type ImageLinkProps = {
	"jcr:title"?: string;
	"j:node"?: JCRNodeWrapper;
	"j:alternateText"?: string;
	"j:target"?: string;
} & (
	| { "j:linkType": "internal"; "j:linknode"?: JCRNodeWrapper; "j:url"?: never }
	| { "j:linkType": "external"; "j:url"?: string; "j:linknode"?: never }
	| { "j:linkType"?: "none"; "j:linknode"?: never; "j:url"?: never }
);
