/**
 * What to tell a shopper when Shopify will not put a discount code on their
 * cart, in the spirit of what checkout says, so a refused code never looks
 * like a button that did nothing.
 *
 * Shopify explains a refusal with a cart warning (a code such as
 * DISCOUNT_NOT_FOUND) or, more rarely, a user error. When neither came back,
 * the message is a general one.
 */

interface CartActionResult {
  warnings?: Array<{
    code?: string | null;
    message?: string | null;
    target?: string | null;
  } | null> | null;
  userErrors?: Array<{ message?: string | null } | null> | null;
}

const BY_WARNING: Record<string, (code: string) => string> = {
  DISCOUNT_NOT_FOUND: (code) => `${code} isn't a valid discount code.`,
  DISCOUNT_CURRENTLY_INACTIVE: (code) => `${code} isn't active right now.`,
  DISCOUNT_CUSTOMER_NOT_ELIGIBLE: (code) => `${code} isn't available.`,
  DISCOUNT_ELIGIBLE_CUSTOMER_MISSING: (code) => `Please log in to use ${code}.`,
  DISCOUNT_CUSTOMER_USAGE_LIMIT_REACHED: (code) =>
    `You've already used ${code} as many times as it allows.`,
  DISCOUNT_USAGE_LIMIT_REACHED: (code) =>
    `${code} has reached its usage limit.`,
  DISCOUNT_NO_ENTITLED_LINE_ITEMS: (code) =>
    `${code} doesn't apply to the items in your cart.`,
  DISCOUNT_INCOMPATIBLE_PURCHASE_TYPE: (code) =>
    `${code} doesn't apply to the items in your cart.`,
  DISCOUNT_NO_ENTITLED_SHIPPING_LINES: (code) =>
    `${code} doesn't apply to the shipping on this order.`,
  DISCOUNT_PURCHASE_NOT_IN_RANGE: (code) =>
    `Your order doesn't meet the spending requirement for ${code}.`,
  DISCOUNT_QUANTITY_NOT_IN_RANGE: (code) =>
    `Your order doesn't have the number of items ${code} requires.`,
  DISCOUNT_CODE_NOT_HONOURED: (code) => `${code} can't be used on this order.`,
};

export function refusedCodeMessage(code: string, result: unknown): string {
  const { warnings, userErrors } = (result ?? {}) as CartActionResult;
  const discountWarnings = (warnings ?? []).filter((entry) =>
    entry?.code?.startsWith("DISCOUNT_"),
  );
  // Prefer the warning about this code, when Shopify says which one it is.
  const warning =
    discountWarnings.find(
      (entry) => entry?.target?.toLowerCase() === code.toLowerCase(),
    ) ?? discountWarnings[0];

  const known = warning?.code ? BY_WARNING[warning.code] : undefined;
  if (known) {
    return known(code);
  }
  const shopifySays =
    warning?.message?.trim() || userErrors?.[0]?.message?.trim();
  if (shopifySays) {
    return `${code} couldn't be added: ${shopifySays}`;
  }
  return `${code} couldn't be added. Check the code and try again.`;
}
