/**
 * Items that are emailed instead of shipped, such as e-gift cards.
 *
 * Multi-recipient sending needs an address and a shipping method for every
 * recipient, and Shopify offers no shipping methods for these items. An
 * e-gift card also already carries its own recipient's email from the product
 * page, so giving it to several recipients would email them all to one person.
 *
 * Read structurally rather than from the generated cart type, for the same
 * reason as in cart-company.ts.
 */

interface CartWithShipping {
  lines?: {
    nodes?: Array<{
      merchandise?: { requiresShipping?: boolean | null } | null;
    } | null> | null;
  } | null;
}

function cartLines(cart: unknown) {
  return (cart as CartWithShipping | null | undefined)?.lines?.nodes ?? [];
}

/** Whether anything in the cart is emailed instead of shipped. Only an
 * explicit "no shipping" counts, so an item without the detail is treated
 * as shippable, exactly as before. */
export function hasDigitalItem(cart: unknown): boolean {
  return cartLines(cart).some(
    (line) => line?.merchandise?.requiresShipping === false,
  );
}

/** Whether the cart holds both emailed and shipped items. */
export function isMixedCart(cart: unknown): boolean {
  return (
    hasDigitalItem(cart) &&
    cartLines(cart).some((line) => line?.merchandise?.requiresShipping === true)
  );
}
