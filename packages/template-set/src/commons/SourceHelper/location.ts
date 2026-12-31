/** The deepest folder that holds every path. Example: two homes of two agencies give the folder of the agencies. */
export const commonFolder = (paths: string[]): string => {
	const [first = [], ...others] = paths.map((path) => path.split("/").slice(0, -1));
	const end = first.findIndex((segment, index) => others.some((other) => other[index] !== segment));
	return (end === -1 ? first : first.slice(0, end)).join("/");
};

/** The paths to name from the site down to the folder, the site excluded unless it is the folder. */
export const breadcrumb = (folder: string, sitePath: string): string[] => {
	if (!folder.startsWith(`${sitePath}/`)) {
		return [folder];
	}

	const segments = folder.slice(sitePath.length + 1).split("/");
	return segments.map((_, index) => `${sitePath}/${segments.slice(0, index + 1).join("/")}`);
};
