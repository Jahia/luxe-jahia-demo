import {
	buildNodeUrl,
	getNodeProps,
	server,
	useServerContext,
} from "@jahia/javascript-modules-library";
import type { JSX } from "react";
import type { JCRNodeWrapper } from "org.jahia.services.content";
import { useTranslation } from "react-i18next";
import type { AgencyProps } from "~/components/Agency/types";
import type { EstateProps } from "./types";
import type { RealtorProps } from "~/components/Realtor/types";
import { LuxeImage } from "~/commons/LuxeImage";
import { SourceHelper } from "~/commons/SourceHelper";
import { referencedIds } from "~/commons/references";
import { telHref } from "~/commons/telHref";
import { hasSharedForm, SharedForm } from "~/commons/SharedForm";
import agentPlaceholder from "/static/img/agent-placeholder.jpg";
import agencyPlaceholder from "/static/img/agency-placeholder.jpg";
import classes from "./EstateContact.module.css";

export interface EstateContactInfo {
	node: JCRNodeWrapper;
	isAgent: boolean;
	name: string;
	specialty?: string;
	image?: JCRNodeWrapper;
	phone?: string;
	email?: string;
}

/**
 * Who answers for a property: an agent of the agency that holds it, or the agency when it has none.
 * Editors choose the agent on the property. Without a choice, it follows the property's identifier,
 * so a property keeps its agent and the agents share the work.
 */
export const useEstateContact = (estate: JCRNodeWrapper): EstateContactInfo | undefined => {
	const { renderContext } = useServerContext();
	// getParent() throws when the agency is not translated in the current language
	const agencyPath = estate.getPath().slice(0, estate.getPath().lastIndexOf("/"));
	// Declared before the checks: the contact changes when the agency becomes readable
	server.render.addCacheDependency({ path: agencyPath }, renderContext);
	if (!estate.getSession().nodeExists(agencyPath)) {
		return undefined;
	}

	const agency = estate.getParent() as JCRNodeWrapper;
	if (!agency.isNodeType("luxe:agency")) {
		return undefined;
	}

	const agencyProps = getNodeProps(agency, [
		"name",
		"image",
		"phone",
		"email",
		"realtors",
	]) as AgencyProps;

	// An agent who is not published yet has no node, and takes the property once they are
	for (const uuid of referencedIds(agency, "realtors")) {
		server.render.addCacheDependency({ uuid }, renderContext);
	}

	// A deleted reference leaves a null entry in weakreference arrays
	const agents = agencyProps.realtors?.filter(Boolean) ?? [];
	if (agents.length === 0) {
		return {
			node: agency,
			isAgent: false,
			name: agencyProps.name ?? agency.getDisplayableName(),
			image: agencyProps.image,
			phone: agencyProps.phone,
			email: agencyProps.email,
		};
	}

	const { realtor: chosen } = getNodeProps(estate, ["realtor"]) as EstateProps;
	const agent =
		// An agent who left the agency no longer answers for its properties
		agents.find((node) => node.getIdentifier() === chosen?.getIdentifier()) ??
		agents[Number.parseInt(estate.getIdentifier().slice(0, 8), 16) % agents.length];
	const { firstName, lastName, specialty, image, phone, email } = getNodeProps(agent, [
		"firstName",
		"lastName",
		"specialty",
		"image",
		"phone",
		"email",
	]) as RealtorProps;
	return {
		node: agent,
		isAgent: true,
		name: [firstName, lastName].filter(Boolean).join(" ") || agent.getDisplayableName(),
		specialty,
		image,
		phone,
		email,
	};
};

/** The agent or agency to talk to about a property. */
export const EstateContactCard = ({ contact }: { contact: EstateContactInfo }): JSX.Element => {
	const { t } = useTranslation();
	return (
		<>
			<SourceHelper kind="reference" text={t("source.estateContact")} items={[contact.node]} />
			<aside className={classes.card} aria-label={t("estate.contact.label")}>
				<LuxeImage
					src={contact.image}
					alt={t(contact.isAgent ? "alt.realtor" : "alt.agency", {
						realtor: contact.name,
						agency: contact.name,
					})}
					fallback={contact.isAgent ? agentPlaceholder : agencyPlaceholder}
					className={classes.photo}
					width={96}
				/>
				<div>
					<p className={classes.label}>{t("estate.contact.label")}</p>
					<p className={classes.name}>
						<a href={buildNodeUrl(contact.node)}>{contact.name}</a>
					</p>
					{contact.specialty && <p>{contact.specialty}</p>}
					{contact.phone && (
						<p>
							<a href={telHref(contact.phone)}>{contact.phone}</a>
						</p>
					)}
					{contact.email && (
						<p>
							<a href={`mailto:${contact.email}`}>{contact.email}</a>
						</p>
					)}
				</div>
			</aside>
		</>
	);
};

/** The two requests a visitor can make about a property. The bar stays in sight while they scroll. */
export const EstateActions = ({
	estate,
	title,
	price,
	contactFor = "",
}: {
	estate: JCRNodeWrapper;
	title: string;
	price?: string;
	contactFor?: string;
}): JSX.Element | null => {
	const { t } = useTranslation();
	const { renderContext } = useServerContext();
	const isEditMode = renderContext.isEditMode();
	const hasViewing = hasSharedForm("viewingForm", renderContext);
	const hasContact = hasSharedForm("contactForm", renderContext);
	if (!hasViewing && !hasContact && !isEditMode) {
		return null;
	}

	// Titles are not unique: the address of the page is what identifies the property
	const fields = { contactFor, property: `${title} (${buildNodeUrl(estate)})` };
	return (
		<section
			className={isEditMode ? classes.authoring : classes.bar}
			aria-label={t("estate.contact.actions")}
		>
			<p className={classes.summary}>
				<strong>{title}</strong>
				{price && <span>{price}</span>}
			</p>
			<div className={classes.buttons}>
				<SharedForm
					area="contactForm"
					variant="secondary"
					className={classes.action}
					label={t("estate.contact.question")}
					title={t("estate.contact.question")}
					fields={fields}
				/>
				<SharedForm
					area="viewingForm"
					className={classes.action}
					label={t("estate.contact.viewing")}
					title={t("estate.contact.viewing")}
					fields={fields}
				/>
			</div>
		</section>
	);
};
