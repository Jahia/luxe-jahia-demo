import { jahiaComponent } from "@jahia/javascript-modules-library";
import { CTA } from "~/mixins/CTA";
import classes from "./banner.module.css";
import type { HeaderProps } from "./types.js";

jahiaComponent(
	{
		nodeType: "luxe:header",
		name: "banner",
		displayName: "Banner",
		componentType: "view",
	},
	({ title, subtitle, ...props }: HeaderProps) => (
		<div className={classes.banner}>
			<div>
				{/* The banner is inside a page, which has its h1 already */}
				{title && <h2>{title}</h2>}
				{subtitle && <p>{subtitle}</p>}
			</div>
			{props.ctaType && props.ctaType !== "none" && <CTA {...props} className={classes.cta} />}
		</div>
	),
);
