import { getNodeProps, buildNodeUrl, jahiaComponent } from "@jahia/javascript-modules-library";
import { useTranslation } from "react-i18next";
import type { RealtorProps } from "~/components/Realtor/types";
import { SourceHelper } from "~/commons/SourceHelper";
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
			<>
				{realtor && <SourceHelper kind="reference" text={t("source.agent")} items={[realtor]} />}
				<figure className={classes.story}>
					{quote && <blockquote>{quote}</blockquote>}
					<figcaption>
						{author && <strong>{author}</strong>}
						{detail && <span>{detail}</span>}
						{realtor && agent && (
							<a href={buildNodeUrl(realtor)}>{t("clientStory.agent", { agent })}</a>
						)}
					</figcaption>
				</figure>
			</>
		);
	},
);
