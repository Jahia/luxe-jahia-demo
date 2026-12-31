import type { JCRNodeWrapper } from "org.jahia.services.content";

// All props are optional at runtime, even CND-mandatory ones
export interface ClientStoryProps {
	quote?: string;
	author?: string;
	/** What the client did. Example: "Sold their apartment in Uzès". */
	detail?: string;
	realtor?: JCRNodeWrapper;
}
