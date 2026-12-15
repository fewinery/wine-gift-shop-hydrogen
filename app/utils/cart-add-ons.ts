import type { MerchProduct } from "~/components/product/merch-upsell";

/**
 * Add-ons in the cart drawer: a promotion banner, a merch row and a wood
 * card row, chosen from what is already in the cart.
 *
 * The merch and wood cards come from the same product metafields the
 * product page uses (custom.merch_upsell and custom.upsell_configuration),
 * so a product that offers them on its page offers them in the cart too.
 * Nothing is ever added on its own: the shopper presses Add.
 */

/** Hidden line attribute on a wood card added from the cart. Its gift message
 * is filled in the cart, under the card, before checkout. */
export const CART_WOOD_CARD_KEY = "_wood_card";

/** The gift message keys, the same ones the product page writes. */
export const GIFT_TO_KEY = "To";
export const GIFT_FROM_KEY = "From";
export const GIFT_MESSAGE_KEY = "Message";
export const GIFT_TO_MAX = 20;
export const GIFT_FROM_MAX = 20;
export const GIFT_MESSAGE_MAX = 100;

export interface CartBanner {
  heading: string;
  text: string;
}

export interface CartAddOnsData {
  banners: CartBanner[];
  merch: MerchProduct[];
  woodCards: MerchProduct[];
}

export const NO_CART_ADD_ONS: CartAddOnsData = {
  banners: [],
  merch: [],
  woodCards: [],
};

interface AttributeLike {
  key?: string | null;
  value?: string | null;
}

export function attributeValue(
  attributes: AttributeLike[] | null | undefined,
  key: string,
) {
  return (
    attributes?.find((attribute) => attribute?.key === key)?.value ?? ""
  ).trim();
}

/** A wood card added from the cart, which carries its message on its line. */
export function isCartWoodCard(attributes: AttributeLike[] | null | undefined) {
  return attributeValue(attributes, CART_WOOD_CARD_KEY) === "1";
}

/** Whether a cart-added wood card still needs its To, From or Message. */
export function giftMessageMissing(
  attributes: AttributeLike[] | null | undefined,
) {
  return (
    isCartWoodCard(attributes) &&
    !(
      attributeValue(attributes, GIFT_TO_KEY) &&
      attributeValue(attributes, GIFT_FROM_KEY) &&
      attributeValue(attributes, GIFT_MESSAGE_KEY)
    )
  );
}
