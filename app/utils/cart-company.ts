/**
 * B2B: the company a signed-in customer is buying for, read from the cart.
 *
 * When a customer who is a contact of a company signs in, Shopify can tie
 * the cart to that company, even on a storefront that is not set up for B2B.
 * From then on the cart only accepts products from the company's catalog,
 * and anything else is refused. The cart drawer uses this to explain why,
 * and multi-recipient sending, not yet tested with company buyers, is
 * hidden for them.
 *
 * Read structurally rather than from the generated cart type: codegen cannot
 * currently run in this repo (two queries share an operation name), so that
 * type lags the cart fragment.
 */

interface CartWithCompany {
  buyerIdentity?: {
    purchasingCompany?: {
      company?: { name?: string | null } | null;
    } | null;
  } | null;
}

/** Whether the cart is tied to a company. */
export function isCompanyCart(cart: unknown): boolean {
  return Boolean(
    (cart as CartWithCompany | null | undefined)?.buyerIdentity
      ?.purchasingCompany,
  );
}

/** The company's name, or null when the cart is not tied to a company or
 * Shopify gives no name. */
export function cartCompanyName(cart: unknown): string | null {
  const name = (cart as CartWithCompany | null | undefined)?.buyerIdentity
    ?.purchasingCompany?.company?.name;
  return name?.trim() || null;
}
