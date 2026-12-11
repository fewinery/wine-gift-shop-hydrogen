/**
 * Shopify tags the storefront treats as instructions.
 *
 * Matched without regard to capital letters or surrounding spaces, the same
 * way the club price message tag is, because a tag typed by hand in the admin
 * will eventually arrive as "No-Price-Displayed " or "no-price-displayed".
 */

/**
 * Hides the price wherever this product's own price would be shown: the
 * product page and the cards on listings and search.
 *
 * Display only. It does not change what the product costs, what the cart
 * charges, or anything at checkout - a tagged product still has its price and
 * still sells at it.
 */
const NO_PRICE_TAG = "no-price-displayed";

export function hidesPrice(tags?: string[] | null) {
  return Boolean(
    tags?.some((tag) => tag.trim().toLowerCase() === NO_PRICE_TAG),
  );
}

/**
 * Keeps a product out of the search bar: the search results page and the
 * dropdown suggestions while typing.
 *
 * The product still opens from its own URL and still shows in any collection
 * it belongs to, so a private collection can hold these products. To keep it
 * out of automated collections as well, add the condition
 * "Product tag is not equal to hide-from-search" to those collections.
 */
const HIDE_FROM_SEARCH_TAG = "hide-from-search";

export function hidesFromSearch(tags?: string[] | null) {
  return Boolean(
    tags?.some((tag) => tag.trim().toLowerCase() === HIDE_FROM_SEARCH_TAG),
  );
}

/**
 * Adds the Storefront API filter that leaves out products tagged
 * hide-from-search, so search pages stay full instead of losing items after
 * the fact.
 */
export function excludeHiddenFromSearch(searchTerm: string) {
  return `${searchTerm} tag_not:${HIDE_FROM_SEARCH_TAG}`;
}
