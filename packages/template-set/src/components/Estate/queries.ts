/** Keeps the homes that are still for sale. `estate` is the selector name of the query. */
export const forSale = (estate = "estate") => `${estate}.[soldOn] IS NULL`;

/** Keeps the homes that are sold. */
export const sold = (estate = "estate") => `${estate}.[soldOn] IS NOT NULL`;
