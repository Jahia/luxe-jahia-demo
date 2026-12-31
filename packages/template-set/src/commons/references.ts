import type { JCRNodeWrapper } from "org.jahia.services.content";

/** The identifiers a reference property holds, the nodes that cannot be read included. */
export const referencedIds = (node: JCRNodeWrapper, property: string): string[] => {
	if (!node.hasProperty(property)) {
		return [];
	}

	const reference = node.getProperty(property);
	return reference.isMultiple()
		? Array.from(reference.getValues(), (value) => String(value.getString()))
		: [String(reference.getString())];
};
