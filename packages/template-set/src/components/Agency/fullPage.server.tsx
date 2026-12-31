import {
	AddContentButtons,
	getNodeProps,
	getNodesByJCRQuery,
	Island,
	jahiaComponent,
	Render,
	server,
} from "@jahia/javascript-modules-library";
import type { RenderContext } from "org.jahia.services.render";
import type { JCRNodeWrapper } from "org.jahia.services.content";

import { ContactSection } from "~/commons/ContactSection";
import type { AgencyProps } from "./types";
import type { RealtorProps } from "~/components/Realtor/types";
import classes from "./fullPage.module.css";
import placeholder from "/static/img/agency-placeholder.jpg";
import MapWithPinClient from "~/commons/Map/MapWithPin.client";
import type { AddressItem } from "~/commons/Map/MapWithPin.client";
import {
	Col,
	ContentHeader,
	HeadingSection,
	List,
	Row,
	Section,
	type ListRowProps,
} from "design-system";
import { LuxeImage } from "~/commons/LuxeImage";
import { SourceHelper } from "~/commons/SourceHelper";
import { useTranslation } from "react-i18next";
import { forSale } from "~/components/Estate/queries";

const MAX_ESTATE = 6;

const getAgencyLanguage = ({
	realtors,
	country,
	renderContext,
}: {
	realtors: JCRNodeWrapper[] | undefined;
	country: string | undefined;
	renderContext: RenderContext;
}) => {
	if (Array.isArray(realtors)) {
		return new Set(
			// A deleted reference leaves a null entry in weakreference arrays
			realtors.filter(Boolean).flatMap((realtor) => {
				server.render.addCacheDependency({ node: realtor }, renderContext);
				const props = getNodeProps(realtor, ["languages"]) as RealtorProps;
				return props.languages || [];
			}),
		);
	}

	return country ? [country.toLowerCase()] : [];
};

jahiaComponent(
	{
		nodeType: "luxe:agency",
		name: "fullPage",
		displayName: "Full Page",
		componentType: "view",
	},
	(
		{
			name,
			description,
			image: imageNode,
			creationDate,
			country,
			address,
			email,
			phone,
			realtors,
		}: AgencyProps,
		{ currentNode, renderContext },
	) => {
		const { t } = useTranslation();
		const currentNodePath = currentNode.getPath();

		const languages = [...getAgencyLanguage({ realtors, country, renderContext })];

		const query = `SELECT *
                       from [luxe:estate] as estate
                       where isdescendantnode('${currentNodePath}') and ${forSale()}
                       order by estate.[jcr:created] DESC`;
		server.render.addCacheDependency(
			{ flushOnPathMatchingRegexp: `${currentNodePath}/.*` },
			renderContext,
		);

		const estates = getNodesByJCRQuery(currentNode.getSession(), query, MAX_ESTATE);

		const agencyLanguagesTranslation = {
			fr: t("list.data.spokenLanguage.fr"),
			en: t("list.data.spokenLanguage.en"),
			de: t("list.data.spokenLanguage.de"),
			es: t("list.data.spokenLanguage.es"),
			it: t("list.data.spokenLanguage.it"),
			us: t("list.data.spokenLanguage.us"),
		};

		const listRows: ListRowProps[] = [
			{
				title: t("list.data.nbRealtor"),
				value: realtors?.length || 0,
			},
			{
				title: t("list.data.creationDate"),
				value: creationDate ? new Date(creationDate).getFullYear() : "",
			},
			{
				title: t("list.data.spokenLanguage.label"),
				value: languages.map((language) => agencyLanguagesTranslation[language]).join(", "),
				className: "textCapitalize",
			},
		];

		const addresses = [{ address, id: currentNode.getIdentifier() }];
		const addressItems: AddressItem[] = addresses
			.filter((item): item is { address: string; id: string } => Boolean(item.address))
			.map((item) => ({ label: item.address, ...item }));

		return (
			<>
				<Section>
					<ContentHeader
						title={name || currentNode.getDisplayableName()}
						image={(props) => (
							<LuxeImage
								src={imageNode}
								alt={t("alt.agency", { agency: name })}
								fallback={placeholder}
								// The header stacks below lg, where the image spans the container
								sizes={["(max-width: 992px) 90vw", "500px"]}
								{...props}
							/>
						)}
						description={description}
					/>
				</Section>
				<Section>
					<List rows={listRows} />
				</Section>
				<Section>
					<Row>
						<Col>
							<ContactSection
								addresses={addressItems}
								email={email}
								phone={phone}
								contactFor={name}
							/>
						</Col>
						<Col>
							<Island
								component={MapWithPinClient}
								props={{
									addresses: addressItems,
									loadingText: t("maps.loading.map"),
									errorMessages: {
										mapLoading: t("maps.error.mapLoading", { error: "{{error}}" }),
										addressNotFound: t("maps.error.addressNotFound"),
										addressGeo: t("maps.error.addressGeo"),
									},
								}}
							/>
						</Col>
					</Row>
				</Section>

				<Section>
					<SourceHelper
						kind="reference"
						text={t("source.agencyAgents")}
						items={realtors?.filter(Boolean)}
					/>
					<HeadingSection title={t("section.heading.experts")} />
					<Row className={classes.rowRealtors}>
						{realtors?.filter(Boolean).map((realtor) => (
							<Col key={realtor.getIdentifier()}>
								<Render node={realtor} view="animate" readOnly />
							</Col>
						))}
					</Row>
				</Section>
				<Section>
					<SourceHelper
						kind="query"
						text={t("source.agencyEstates", { max: MAX_ESTATE })}
						folder={currentNode}
					/>
					<HeadingSection title={t("section.heading.exclusiveAgencyEstates")} />
					<Row className={classes.rowEstates}>
						{renderContext.isEditMode() && (
							<Col key="addNewRealEstate">
								<AddContentButtons nodeTypes={["luxe:estate"]} />
							</Col>
						)}

						{estates.map((estate) => (
							<Col key={estate.getIdentifier()}>
								<Render node={estate as JCRNodeWrapper} readOnly />
							</Col>
						))}
					</Row>
				</Section>
			</>
		);
	},
);
