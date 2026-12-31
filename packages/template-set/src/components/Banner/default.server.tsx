import { jahiaComponent } from "@jahia/javascript-modules-library";
import { CTA } from "~/mixins/CTA/index.tsx";
import classes from "./default.module.css";
import type { BannerProps } from "./types.js";

jahiaComponent(
	{
		componentType: "view",
		nodeType: "luxe:banner",
	},
	({ title, text, ...cta }: BannerProps) => (
		<div className={classes.banner}>
			<div>
				<h2>{title}</h2>
				{text && <p>{text}</p>}
			</div>
			{cta.ctaType && cta.ctaType !== "none" && <CTA {...cta} className={classes.cta} />}
		</div>
	),
);
