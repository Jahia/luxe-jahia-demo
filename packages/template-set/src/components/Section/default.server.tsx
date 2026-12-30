import {
	AddContentButtons,
	getChildNodes,
	jahiaComponent,
	Render,
} from "@jahia/javascript-modules-library";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import { Section } from "design-system";

export interface SectionProps {
	"jcr:title"?: string;
	"arrangement"?: "left" | "center" | "right";
	/** Identifier of the section in the page. Links reach it with `#anchor`. */
	"anchor"?: string;
}

jahiaComponent(
	{
		nodeType: "luxe:section",
		name: "default",
		componentType: "view",
	},
	({ arrangement = "center", anchor }: SectionProps, { currentNode }) => {
		const sectionContents = getChildNodes(currentNode, 100);
		return (
			<Section id={anchor || undefined}>
				{sectionContents.map((content) => (
					<Render
						key={content.getIdentifier()}
						node={content as JCRNodeWrapper}
						parameters={{ arrangement }}
					/>
				))}
				<AddContentButtons />
			</Section>
		);
	},
);
