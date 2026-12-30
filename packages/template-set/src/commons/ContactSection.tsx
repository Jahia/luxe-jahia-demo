import {
	AbsoluteArea,
	getChildNodes,
	Island,
	server,
	useServerContext,
} from "@jahia/javascript-modules-library";
import type { JSX } from "react";
import ContactClient, { type ContactProps } from "./Contact.client";

/** Area of the home page holding the contact form that every agent and agency page shows. */
const CONTACT_FORM_AREA = "contactForm";

type ContactSectionProps = Pick<ContactProps, "addresses" | "phone" | "email" | "contactFor">;

/**
 * Contact details, and the site's contact form in a dialog.
 * While authoring, the form is shown on the page: an area in a closed dialog cannot be edited.
 */
export const ContactSection = (props: ContactSectionProps): JSX.Element => {
	const { renderContext } = useServerContext();
	// getHome() returns null in live until the home page is published
	const homeNode = renderContext.getSite().getHome();
	const isEditMode = renderContext.isEditMode();

	if (homeNode) {
		// The dialog button depends on the form being there
		server.render.addCacheDependency(
			{ flushOnPathMatchingRegexp: `${homeNode.getPath()}/${CONTACT_FORM_AREA}(/.*)?` },
			renderContext,
		);
	}

	const showDialog =
		!isEditMode &&
		Boolean(homeNode?.hasNode(CONTACT_FORM_AREA)) &&
		getChildNodes(homeNode.getNode(CONTACT_FORM_AREA), 1).length > 0;

	const area = homeNode && (
		<AbsoluteArea
			name={CONTACT_FORM_AREA}
			parent={homeNode}
			numberOfItems={1}
			allowedNodeTypes={["fmdb:formReference", "fmdb:form"]}
		/>
	);

	return (
		<>
			<Island component={ContactClient} props={{ ...props, hasForm: showDialog }}>
				{showDialog && area}
			</Island>
			{isEditMode && area}
		</>
	);
};
