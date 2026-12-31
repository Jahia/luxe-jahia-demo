import { buildNodeUrl, getNodeProps } from "@jahia/javascript-modules-library";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import { telHref } from "~/commons/telHref";
import classes from "./AgentLine.module.css";
import type { RealtorProps } from "./types.js";

/** Who the agent is and how to call them, in two lines. */
export const AgentLine = ({ agent }: { agent: JCRNodeWrapper }) => {
	const { firstName, lastName, territory, phone } = getNodeProps(agent, [
		"firstName",
		"lastName",
		"territory",
		"phone",
	]) as RealtorProps;

	return (
		<p className={classes.agent}>
			<span>
				<a href={buildNodeUrl(agent)}>
					{[firstName, lastName].filter(Boolean).join(" ") || agent.getDisplayableName()}
				</a>
				{territory && `, ${territory}`}
			</span>
			{phone && <a href={telHref(phone)}>{phone}</a>}
		</p>
	);
};
