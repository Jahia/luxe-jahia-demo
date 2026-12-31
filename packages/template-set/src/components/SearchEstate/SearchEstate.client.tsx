import { Row, Section, Pagination, PaginationHeader } from "design-system";
import { useEffect, useRef, useState } from "react";
import { fetchEstate, graphqlFetch } from "./graphql.ts";
import classes from "./SearchEstate.client.module.css";
import SearchEstateFormClient from "./SearchEstateForm.client.tsx";
import SearchResultsClient from "./SearchResults.tsx";
import type { QueryConfig, FetchEstateResult } from "./types.ts";
import { useTranslation } from "react-i18next";

export default function SearchEstateClient({
	config,
	results: initialResults,
	isEditMode,
}: {
	config: QueryConfig;
	results: FetchEstateResult;
	isEditMode: boolean;
}) {
	const { t } = useTranslation();
	const [params, setParams] = useState(config.params);
	const [results, setResults] = useState(initialResults);
	const [limit, setLimit] = useState(config.limit);

	// Scroll to top once the new page of results is committed to the DOM.
	// Scrolling at click time races with the fetch: the list replacement and
	// its progressive reveal resize the document mid-animation and the
	// browser cancels the smooth scroll.
	const scrollAfterUpdate = useRef(false);
	useEffect(() => {
		if (!scrollAfterUpdate.current) return;
		scrollAfterUpdate.current = false;
		window.scrollTo({ top: 0, behavior: "smooth" });
	}, [results]);

	const totalPages = Math.ceil(results.totalCount / limit);

	const updateSearchResults = (newParams: typeof params, page: number, limit: number) => {
		// Build URL query string
		const q = new URLSearchParams(
			Object.entries(newParams).flatMap(([k, vals]) => vals.map((v) => [k, v])),
		);

		if (page !== 1) q.set("page", page.toString());
		if (limit !== 30) q.set("limit", limit.toString());

		// Update browser history
		const url = `${window.location.pathname}${q.size > 0 ? `?${q.toString()}` : ""}`;
		history.pushState(null, "", url);

		// Fetch new results
		fetchEstate(graphqlFetch(config.gqlUrl), {
			...config,
			params: newParams,
			offset: (page - 1) * limit,
			limit,
		})
			.then((result) => {
				setResults(result);
			})
			.catch((error) => {
				// If you are copying this code, consider adding an error state to display a user-friendly message
				// and invite the user to retry the search. For simplicity, we just log the error here.
				console.error("Failed to fetch search results:", error);
			});
	};

	const handlePageChange = (newPage: number) => {
		scrollAfterUpdate.current = true;
		updateSearchResults(params, newPage, limit);
	};

	const handlePageSizeChange = (newLimit: number) => {
		setLimit(newLimit);
		updateSearchResults(params, 1, newLimit); // Reset to page 1 when page size changes
	};

	const handleFilterChange = (newParams: typeof params) => {
		setParams(newParams);
		updateSearchResults(newParams, 1, limit); // Reset to page 1 when filters change
	};

	return (
		<Section>
			<Row className={classes.searchRow}>
				<SearchEstateFormClient onChange={handleFilterChange} params={params} />
				{/* The form has no field for the area, which comes from a link */}
				{(params["state"]?.length ?? 0) > 0 && (
					<button
						type="button"
						className={classes.clearArea}
						onClick={() => handleFilterChange({ ...params, state: [] })}
					>
						{t("form.estate.everyArea")}
					</button>
				)}
			</Row>

			{totalPages > 1 && (
				<Row>
					<PaginationHeader
						label={t("pagination.showing", {
							from: (results.currentPage - 1) * limit + 1,
							to: Math.min(results.currentPage * limit, results.totalCount),
							total: results.totalCount,
						})}
						pageSize={limit}
						pageSizeOptions={[9, 18, 30, 48, 90]}
						onPageSizeChange={handlePageSizeChange}
						pageSizeLabel={t("pagination.itemsPerPage")}
					/>
				</Row>
			)}

			{/* Visually-hidden section heading: the estate card h3s would
			    otherwise follow the page h1 directly (heading order) */}
			<h2 className={classes.srOnly}>{t("form.estate.resultsHeading")}</h2>
			<Row className={classes.resultsRow}>
				<SearchResultsClient
					results={results.estates}
					isEditMode={isEditMode}
					locale={config.language}
				/>
			</Row>

			{totalPages > 1 && (
				<Row>
					<Pagination
						currentPage={results.currentPage}
						totalPages={Math.ceil(results.totalCount / limit)}
						onPageChange={handlePageChange}
						scrollToTop={false}
						previousLabel={t("pagination.previous")}
						nextLabel={t("pagination.next")}
						pageLabel={(page) => t("pagination.page", { page })}
						ariaLabel={t("pagination.label")}
					/>
				</Row>
			)}
		</Section>
	);
}
