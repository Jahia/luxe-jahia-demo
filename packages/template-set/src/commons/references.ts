import { server } from "@jahia/javascript-modules-library";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import type { RenderContext } from "org.jahia.services.render";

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

/** Renders the block again when a referenced node changes, an unpublished node that comes back included. */
export const dependOnReferences = (
	node: JCRNodeWrapper,
	property: string,
	renderContext: RenderContext,
): void => {
	for (const uuid of referencedIds(node, property)) {
		server.render.addCacheDependency({ uuid }, renderContext);
	}
};
