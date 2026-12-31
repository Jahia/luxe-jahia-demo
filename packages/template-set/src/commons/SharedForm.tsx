import {
	AbsoluteArea,
	getChildNodes,
	getNodeProps,
	Island,
	server,
	useServerContext,
} from "@jahia/javascript-modules-library";
import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import type { RenderContext } from "org.jahia.services.render";
import { referencedIds } from "./references";
import { SourceHelper } from "./SourceHelper";
import FormDialogClient, { type FormDialogProps } from "./FormDialog.client";

/**
 * Areas of the home page that hold a form shown on many pages, so that editors change it once.
 * - `contactForm`: agent, agency and property pages
 * - `viewingForm`: property pages
 */
export type SharedFormArea = "contactForm" | "viewingForm";

/** Whether visitors can see a form in the area. The fragment is flushed when that changes. */
export const hasSharedForm = (area: SharedFormArea, renderContext: RenderContext): boolean => {
	// getHome() returns null in live until the home page is published
	const homeNode = renderContext.getSite().getHome();
	if (!homeNode) {
		return false;
	}

	server.render.addCacheDependency(
		{ flushOnPathMatchingRegexp: `${homeNode.getPath()}/${area}(/.*)?` },
		renderContext,
	);
	if (!homeNode.hasNode(area)) {
		return false;
	}

	const [form] = getChildNodes(homeNode.getNode(area), 1) as JCRNodeWrapper[];
	if (!form?.isNodeType("fmdb:formReference")) {
		return Boolean(form);
	}

	// The reference stays when its form is unpublished or deleted, and shows nothing then
	const [uuid] = referencedIds(form, "j:node");
	if (!uuid) {
		return false;
	}

	server.render.addCacheDependency({ uuid }, renderContext);
	return Boolean(getNodeProps(form, ["j:node"])["j:node"]);
};

interface SharedFormProps extends Omit<FormDialogProps, "children"> {
	area: SharedFormArea;
}

/**
 * A button that opens a shared form in a dialog. It renders nothing while the area is empty.
 * While authoring, the form is shown on the page: an area in a closed dialog cannot be edited.
 */
export const SharedForm = ({ area, ...dialog }: SharedFormProps): JSX.Element | null => {
	const { renderContext } = useServerContext();
	const { t } = useTranslation();
	const homeNode = renderContext.getSite().getHome();
	const isEditMode = renderContext.isEditMode();
	const hasForm = hasSharedForm(area, renderContext);

	if (!homeNode || (!hasForm && !isEditMode)) {
		return null;
	}

	const form = (
		<AbsoluteArea
			name={area}
			parent={homeNode}
			numberOfItems={1}
			allowedNodeTypes={["fmdb:formReference", "fmdb:form"]}
		/>
	);

	return isEditMode ? (
		<div>
			<SourceHelper kind="shared" text={t(`source.${area}`)} folder={homeNode} />
			<p>
				<strong>{dialog.title}</strong>
			</p>
			{form}
		</div>
	) : (
		<Island component={FormDialogClient} props={dialog}>
			{form}
		</Island>
	);
};
