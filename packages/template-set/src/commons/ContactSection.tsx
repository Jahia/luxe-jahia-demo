import type { JSX } from "react";
import { HeadingSection } from "design-system";
import { useTranslation } from "react-i18next";
import classes from "./ContactSection.module.css";
import { SharedForm } from "./SharedForm";
import { telHref } from "./telHref";

interface ContactSectionProps {
	addresses: { address: string; id: string }[];
	phone?: string;
	email?: string;
	/** Name of the agent or agency, sent with the form. */
	contactFor?: string;
}

/** Contact details of an agent or agency, and the site's contact form in a dialog. */
export const ContactSection = ({
	addresses,
	phone,
	email,
	contactFor = "",
}: ContactSectionProps): JSX.Element => {
	const { t } = useTranslation();
	return (
		<>
			<HeadingSection title={t("section.heading.contact")} />
			<address>
				{addresses.length > 0 && (
					<div className={classes.row}>
						<strong className={classes.label}>{t("section.contact.address")}</strong>
						{addresses.map(({ address, id }) => (
							<span key={id}>{address}</span>
						))}
					</div>
				)}
				{phone && (
					<div className={classes.row}>
						<strong className={classes.label}>{t("section.contact.phone")}</strong>
						<a href={telHref(phone)}>{phone}</a>
					</div>
				)}
				{email && (
					<div className={classes.row}>
						<strong className={classes.label}>{t("section.contact.email")}</strong>
						<a href={`mailto:${email}`}>{email}</a>
					</div>
				)}
			</address>
			<SharedForm
				area="contactForm"
				label={t("section.contact.btn")}
				title={t("form.contact.dialog.title")}
				fields={{ contactFor }}
			/>
		</>
	);
};
