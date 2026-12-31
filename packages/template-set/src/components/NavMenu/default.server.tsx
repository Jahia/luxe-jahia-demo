import {
	buildNodeUrl,
	jahiaComponent,
	JImage,
	useServerContext,
} from "@jahia/javascript-modules-library";
import clsx from "clsx";
import { LanguageSwitcher } from "./LanguageSwitcher";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import classes from "./default.module.css";
import { NavigationToggler } from "~/components/NavMenu/NavigationToggler";
import { CTA, type CTAProps } from "~/mixins/CTA";
import { useTranslation } from "react-i18next";

export type NavMenuProps = {
	"jcr:title"?: string;
	"brandText"?: string;
	"brandImage"?: JCRNodeWrapper;
	"brandImageMobile"?: JCRNodeWrapper;
} & CTAProps;

export const NavigationMenu = jahiaComponent(
	{
		nodeType: "luxe:navigationMenu",
		displayName: "Navigation Menu",
		name: "default",
		componentType: "view",
		properties: {
			"cache.mainResource": "true",
		},
	},
	({ brandText, brandImage, ...props }: NavMenuProps) => {
		const { renderContext } = useServerContext();
		const { t } = useTranslation();
		const siteName = renderContext.getSite().getTitle();
		const home = renderContext.getSite().getHome();

		return (
			<nav className={clsx(classes.navbar)}>
				<div className={classes.containerFluid}>
					<a href={buildNodeUrl(home)} className={classes.brand}>
						{brandImage && (
							<JImage
								src={brandImage}
								alt={t("alt.logo", { siteName })}
								width={100}
								// Above the fold on every page
								loading="eager"
							/>
						)}
						{brandText}
					</a>
					<NavigationToggler />
					{/* ctaType is undefined on content predating the CTA mixin */}
					{props.ctaType && props.ctaType !== "none" && <CTA {...props} className={classes.cta} />}
					<LanguageSwitcher />
				</div>
			</nav>
		);
	},
);
