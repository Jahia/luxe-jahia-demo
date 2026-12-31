import { getNodeProps, buildNodeUrl, jahiaComponent } from "@jahia/javascript-modules-library";
import { useTranslation } from "react-i18next";
import type { RealtorProps } from "~/components/Realtor/types";
import classes from "./default.module.css";
import type { ClientStoryProps } from "./types.js";

jahiaComponent(
	{
		componentType: "view",
		nodeType: "luxe:clientStory",
	},
	({ quote, author, detail, realtor }: ClientStoryProps) => {
		const { t } = useTranslation();
		const { firstName, lastName } = (
			realtor ? getNodeProps(realtor, ["firstName", "lastName"]) : {}
		) as RealtorProps;
		const agent = [firstName, lastName].filter(Boolean).join(" ");

		return (
			<figure className={classes.story}>
				<blockquote>{quote}</blockquote>
				<figcaption>
					<strong>{author}</strong>
					{detail && <span>{detail}</span>}
					{realtor && agent && (
						<a href={buildNodeUrl(realtor)}>{t("clientStory.agent", { agent })}</a>
					)}
				</figcaption>
			</figure>
		);
	},
);
