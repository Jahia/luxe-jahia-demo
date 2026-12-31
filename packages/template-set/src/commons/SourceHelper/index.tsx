import { useServerContext } from "@jahia/javascript-modules-library";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import { breadcrumb, commonFolder } from "./location";
import classes from "./styles.module.css";

interface SourceHelperProps {
	/** How the content gets on the page. */
	kind: "query" | "reference" | "shared";
	/** What shows, and how to change it. Already translated. */
	text: string;
	/** The nodes that show. The helper names the folder that holds them all. */
	items?: JCRNodeWrapper[];
	/** The folder to name, when it is known without the nodes. */
	folder?: JCRNodeWrapper;
}

/**
 * Tells editors that the content below is stored outside the page, and where.
 * It renders in Page Builder only.
 */
export const SourceHelper = ({
	kind,
	text,
	items = [],
	folder,
}: SourceHelperProps): JSX.Element | null => {
	const { t } = useTranslation();
	const { renderContext, jcrSession } = useServerContext();
	if (!renderContext.isEditMode()) {
		return null;
	}

	const sitePath = renderContext.getSite().getPath();
	const nameOf = (path: string) => {
		if (path === `${sitePath}/contents`) {
			return t("source.contentFolders");
		}

		// A folder that is not translated in the current language cannot be read
		return jcrSession.nodeExists(path)
			? jcrSession.getNode(path).getDisplayableName()
			: path.slice(path.lastIndexOf("/") + 1);
	};

	const folderPath = folder?.getPath() ?? commonFolder(items.map((node) => node.getPath()));

	return (
		<aside className={classes.helper} data-source={kind}>
			<strong className={classes.kind}>{t(`source.kind.${kind}`)}</strong>
			<span>{text}</span>
			{folderPath && (
				<span className={classes.location}>
					{t("source.storedIn", {
						location: breadcrumb(folderPath, sitePath).map(nameOf).join(" › "),
						interpolation: { escapeValue: false },
					})}
				</span>
			)}
		</aside>
	);
};
