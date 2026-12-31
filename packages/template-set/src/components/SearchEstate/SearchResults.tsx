import clsx from "clsx";
import { ClickableCard, Col, Image, ProgressiveList } from "design-system";
import classes from "./SearchResults.module.css";
import { formatPrice } from "~/components/Estate/price";
import type { Estate } from "./types.ts";
import { useTranslation } from "react-i18next";

export default function SearchResultsClient({
	results,
	isEditMode,
	locale,
}: {
	results: Estate[];
	isEditMode: boolean;
	locale: string;
}) {
	const { t } = useTranslation();
	if (results.length === 0) {
		return (
			<Col>
				<p>{t("form.estate.empty")}</p>
			</Col>
		);
	}

	return (
		<ProgressiveList
			items={results}
			itemKey="url"
			delayMs={100}
			animationType="fadeInUp"
			// Re-mount (and replay the reveal animation) only when the result
			// set actually changes, not on every parent render
			key={results.map((node) => node.url).join("|")}
		>
			{(node, index, key, style, className) => (
				<Col key={key} style={style} className={clsx(className, isEditMode && classes.editMode)}>
					<ClickableCard
						href={node.url}
						title={node.title}
						image={({ className }) => (
							<Image src={node.image} alt={node.title} className={className} />
						)}
						description={
							<>
								{node.bedrooms} {t("estate.bedrooms.label")} <span>✦</span>{" "}
								{node.surface.toLocaleString(locale)} m<sup>2</sup>
							</>
						}
						footer={formatPrice(node, locale, t)}
					/>
				</Col>
			)}
		</ProgressiveList>
	);
}
