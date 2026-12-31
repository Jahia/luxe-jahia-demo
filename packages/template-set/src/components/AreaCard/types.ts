import type { JCRNodeWrapper } from "org.jahia.services.content";

// All props are optional at runtime, even CND-mandatory ones
export interface AreaCardProps {
	title?: string;
	image?: JCRNodeWrapper;
	/** Values of the "State or region" field of the homes in the area. Example: "New York". */
	states?: string[];
	/** The page with the search results. */
	resultsPage?: JCRNodeWrapper;
}
