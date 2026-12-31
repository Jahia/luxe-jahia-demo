import { type ReactNode, useEffect, useRef, useState } from "react";
import { Dialog, HeadingSection } from "design-system";
import classes from "./Contact.client.module.css";
import { useTranslation } from "react-i18next";

/** Name of the hidden field of the contact form that says who the request is for. */
const CONTACT_FOR_FIELD = "contactFor";

export interface ContactProps {
	addresses: { address: string; id: string }[];
	phone?: string;
	email?: string;
	/** Name of the agent or agency, sent with the form. */
	contactFor?: string;
	/** Whether children hold a form: an island gets children even when it is given none. */
	hasForm: boolean;
	/** The contact form, shown in the dialog. */
	children?: ReactNode;
}

export default function ContactClient({
	addresses,
	phone,
	email,
	contactFor = "",
	hasForm,
	children,
}: ContactProps) {
	const { t } = useTranslation();
	const [isOpen, setIsOpen] = useState(false);
	const formWrapperRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const wrapper = formWrapperRef.current;
		if (!wrapper) return;

		const fill = () => {
			const field = wrapper.querySelector<HTMLInputElement>(`input[name="${CONTACT_FOR_FIELD}"]`);
			if (field) field.value = contactFor;
		};

		// Formidable may take the form over before or after this effect
		fill();
		wrapper.addEventListener("formidable:ready", fill);
		wrapper.addEventListener("formidable:newForm", fill);
		return () => {
			wrapper.removeEventListener("formidable:ready", fill);
			wrapper.removeEventListener("formidable:newForm", fill);
		};
	}, [contactFor]);

	return (
		<>
			<HeadingSection title={t("section.heading.contact")} />
			<address>
				{addresses.length > 0 && (
					<div className={classes.row}>
						<strong className={classes.label}>{t("section.contact.address")}</strong>
						{addresses.map(({ address, id }) => {
							return <span key={id}>{address}</span>;
						})}
					</div>
				)}
				{phone && (
					<div className={classes.row}>
						<strong className={classes.label}>{t("section.contact.phone")}</strong>
						<a href={`tel:${phone}`}>{phone}</a>
					</div>
				)}
				{email && (
					<div className={classes.row}>
						<strong className={classes.label}>{t("section.contact.email")}</strong>
						<a href={`mailto:${email}`}>{email}</a>
					</div>
				)}
			</address>
			{hasForm && (
				<>
					<button type="button" className={classes.btn} onClick={() => setIsOpen(true)}>
						{t("section.contact.btn")}
					</button>

					<Dialog
						title={t("form.contact.dialog.title")}
						isOpen={isOpen}
						setIsOpen={setIsOpen}
						className={classes.dialog}
					>
						<div ref={formWrapperRef} className={classes.formWrapper}>
							{children}
						</div>
					</Dialog>
				</>
			)}
		</>
	);
}
