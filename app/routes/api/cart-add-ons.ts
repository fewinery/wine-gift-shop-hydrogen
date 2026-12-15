import { CacheNone, generateCacheControlHeader } from "@shopify/hydrogen";
import { data, type LoaderFunctionArgs } from "react-router";
import type { MerchProduct } from "~/components/product/merch-upsell";
import {
  type CartAddOnsData,
  type CartBanner,
  NO_CART_ADD_ONS,
} from "~/utils/cart-add-ons";

/**
 * The cart drawer's add-ons for the cart as it is now: the banners whose
 * condition the cart meets, and the merch and wood cards the products in the
 * cart offer through their metafields.
 *
 * Products are read by id, which is how the storefront also returns unlisted
 * ones; drafts and products not on this storefront's channel stay hidden.
 */

const NO_STORE = {
  "Cache-Control": generateCacheControlHeader(CacheNone()),
};

const ADD_ON_PRODUCT = `#graphql
  fragment CartAddOnProduct on Product {
    id
    title
    handle
    featuredImage {
      url
      altText
    }
    options {
      name
      optionValues {
        name
        swatch {
          color
        }
      }
    }
    variants(first: 20) {
      nodes {
        id
        title
        availableForSale
        price {
          amount
          currencyCode
        }
        image {
          url
          altText
        }
        selectedOptions {
          name
          value
        }
      }
    }
  }
`;

const CART_ADD_ONS_QUERY = `#graphql
  query CartAddOns(
    $ids: [ID!]!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    nodes(ids: $ids) {
      ... on Product {
        id
        handle
        tags
        collections(first: 50) {
          nodes {
            handle
          }
        }
        merchUpsell: metafield(namespace: "custom", key: "merch_upsell") {
          reference {
            ... on Metaobject {
              fields {
                key
                value
                references(first: 50) {
                  nodes {
                    ...CartAddOnProduct
                  }
                }
              }
            }
          }
        }
        upsellConfiguration: metafield(
          namespace: "custom"
          key: "upsell_configuration"
        ) {
          reference {
            ... on Metaobject {
              fields {
                key
                value
                references(first: 50) {
                  nodes {
                    ...CartAddOnProduct
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  ${ADD_ON_PRODUCT}
`;

interface MetaobjectField {
  key: string;
  value?: string | null;
  references?: { nodes?: Array<MerchProduct | null> | null } | null;
}

interface CartProduct {
  id: string;
  handle: string;
  tags?: string[] | null;
  collections?: { nodes?: Array<{ handle: string }> | null } | null;
  merchUpsell?: { reference?: { fields?: MetaobjectField[] } | null } | null;
  upsellConfiguration?: {
    reference?: { fields?: MetaobjectField[] } | null;
  } | null;
}

interface CartLineLike {
  quantity?: number | null;
  merchandise?: { product?: { id?: string | null } | null } | null;
}

interface BannerSettings {
  heading?: string;
  text?: string;
  condition?: string;
  match?: string;
  minQuantity?: number;
}

/** The products an active add-on entry lists under one of its fields. */
function listedProducts(
  fields: MetaobjectField[] | undefined,
  key: string,
): MerchProduct[] {
  const active =
    fields?.find((field) => field.key === "active")?.value === "true";
  if (!active) {
    return [];
  }
  return (fields?.find((field) => field.key === key)?.references?.nodes ??
    []) as MerchProduct[];
}

function unique(products: MerchProduct[]) {
  const seen = new Set<string>();
  return products.filter((product) => {
    if (!product?.id || seen.has(product.id)) {
      return false;
    }
    seen.add(product.id);
    return true;
  });
}

/** Comma-separated handles or tags from the editor, compared ignoring case. */
function matchList(value?: string) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

/** Whether one product meets a banner's condition. */
function productMatches(
  product: CartProduct,
  condition: string,
  wanted: string[],
) {
  if (condition === "any") {
    return true;
  }
  if (wanted.length === 0) {
    return false;
  }
  if (condition === "product") {
    return wanted.includes(product.handle.toLowerCase());
  }
  if (condition === "tag") {
    return (product.tags ?? []).some((tag) =>
      wanted.includes(tag.toLowerCase()),
    );
  }
  // "collection"
  return (product.collections?.nodes ?? []).some((collection) =>
    wanted.includes(collection.handle.toLowerCase()),
  );
}

/**
 * A banner shows when the cart holds at least its minimum number of items
 * that meet its condition: from a collection, a given product, or with a tag.
 */
function bannerShows(
  settings: BannerSettings,
  lines: CartLineLike[],
  products: Map<string, CartProduct>,
) {
  if (!(settings.heading?.trim() || settings.text?.trim())) {
    return false;
  }
  const condition = settings.condition || "any";
  const wanted = matchList(settings.match);
  const minimum = Math.max(1, Number(settings.minQuantity) || 1);
  let count = 0;
  for (const line of lines) {
    const product = products.get(line.merchandise?.product?.id ?? "");
    if (product && productMatches(product, condition, wanted)) {
      count += line.quantity ?? 0;
    }
  }
  return count >= minimum;
}

export async function loader({ context }: LoaderFunctionArgs) {
  const { cart, storefront, weaverse } = context;
  const [cartData, theme] = await Promise.all([
    cart.get(),
    weaverse.loadThemeSettings(),
  ]);
  // loadThemeSettings returns { theme, ... }; the saved values live in .theme.
  const settings = (theme?.theme ?? {}) as Record<string, unknown>;
  if (settings.cartAddOnsEnabled !== true) {
    return data(NO_CART_ADD_ONS, { headers: NO_STORE });
  }

  const lines = ((cartData as { lines?: { nodes?: CartLineLike[] } } | null)
    ?.lines?.nodes ?? []) as CartLineLike[];
  const ids = [
    ...new Set(
      lines
        .map((line) => line.merchandise?.product?.id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  if (ids.length === 0) {
    return data(NO_CART_ADD_ONS, { headers: NO_STORE });
  }

  const result = await storefront
    .query<{ nodes: Array<CartProduct | null> }>(CART_ADD_ONS_QUERY, {
      variables: {
        ids,
        country: storefront.i18n.country,
        language: storefront.i18n.language,
      },
      cache: storefront.CacheNone(),
    })
    .catch((error: unknown) => {
      console.error("Cart add-ons lookup failed:", error);
      return null;
    });
  const products = new Map<string, CartProduct>();
  for (const node of result?.nodes ?? []) {
    if (node?.id) {
      products.set(node.id, node);
    }
  }

  const merch: MerchProduct[] = [];
  const woodCards: MerchProduct[] = [];
  for (const id of ids) {
    const product = products.get(id);
    merch.push(
      ...listedProducts(product?.merchUpsell?.reference?.fields, "merch"),
    );
    woodCards.push(
      ...listedProducts(
        product?.upsellConfiguration?.reference?.fields,
        "wood_cards",
      ),
    );
  }

  const banners: CartBanner[] = [1, 2]
    .map((slot) => ({
      heading: String(settings[`cartBanner${slot}Heading`] ?? ""),
      text: String(settings[`cartBanner${slot}Text`] ?? ""),
      condition: String(settings[`cartBanner${slot}Condition`] ?? "any"),
      match: String(settings[`cartBanner${slot}Match`] ?? ""),
      minQuantity: Number(settings[`cartBanner${slot}MinQuantity`] ?? 1),
    }))
    .filter((banner) => bannerShows(banner, lines, products))
    .map(({ heading, text }) => ({
      heading: heading.trim(),
      text: text.trim(),
    }));

  const body: CartAddOnsData = {
    banners,
    merch: unique(merch),
    woodCards: unique(woodCards),
  };
  return data(body, { headers: NO_STORE });
}
