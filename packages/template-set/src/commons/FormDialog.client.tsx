import clsx from "clsx";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Dialog } from "design-system";
import classes from "./FormDialog.client.module.css";

export interface FormDialogProps {
	/** Label of the button that opens the dialog. */
	label: string;
	title: string;
	variant?: "primary" | "secondary";
	/** Class of the button that opens the dialog. */
	className?: string;
	/** Values of the hidden fields of the form, by field name. Example: `{ contactFor: "Annette Franklin" }`. */
	fields?: Record<string, string>;
	/** The form. */
	children?: ReactNode;
}

const defaultFields = {};

export default function FormDialogClient({
	label,
	title,
	variant = "primary",
	className,
	fields = defaultFields,
	children,
}: FormDialogProps) {
	const [isOpen, setIsOpen] = useState(false);
	const formWrapperRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const wrapper = formWrapperRef.current;
		if (!wrapper) return;

		const fill = () => {
			for (const input of Array.from(
				wrapper.querySelectorAll<HTMLInputElement>('input[type="hidden"]'),
			)) {
				if (input.name in fields) input.value = fields[input.name];
			}
		};

		// Formidable may take the form over before or after this effect
		fill();
		wrapper.addEventListener("formidable:ready", fill);
		wrapper.addEventListener("formidable:newForm", fill);
		return () => {
			wrapper.removeEventListener("formidable:ready", fill);
			wrapper.removeEventListener("formidable:newForm", fill);
		};
	}, [fields]);

	return (
		<>
			<button
				type="button"
				className={clsx(classes.btn, variant === "secondary" && classes.secondary, className)}
				onClick={() => setIsOpen(true)}
			>
				{label}
			</button>
			<Dialog title={title} isOpen={isOpen} setIsOpen={setIsOpen} className={classes.dialog}>
				<div ref={formWrapperRef} className={classes.formWrapper}>
					{children}
				</div>
			</Dialog>
		</>
	);
}
