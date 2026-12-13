import {
  Analytics,
  CartForm,
  type CartQueryDataReturn,
} from "@shopify/hydrogen";
import type {
  CartBuyerIdentityInput,
  CartLineInput,
  CartLineUpdateInput,
} from "@shopify/hydrogen/storefront-api-types";
import { Suspense } from "react";
import {
  type ActionFunctionArgs,
  Await,
  data,
  type LoaderFunctionArgs,
  redirect,
  useLoaderData,
} from "react-router";
import invariant from "tiny-invariant";
import { CartMain } from "~/components/cart/cart-main";
import { ProductCard } from "~/components/product/product-card";
import { Section } from "~/components/section";
import { Swimlane } from "~/components/swimlane";
import { PRODUCT_CARD_FRAGMENT } from "~/graphql/fragments";
import { getAttributionAttributes } from "~/utils/ad-attribution";
import { getFeaturedProducts } from "~/utils/featured-products";
import {
  getStorefrontHost,
  STOREFRONT_ATTRIBUTE,
} from "~/utils/storefront-attribute";

export async function action({ request, context }: ActionFunctionArgs) {
  const { cart } = context;
  const formData = await request.formData();
  const { action: cartFormAction, inputs } = CartForm.getFormInput(formData);

  invariant(cartFormAction, "No cartAction defined");

  const status = 200;
  let result: CartQueryDataReturn;
  // The add itself, kept apart: the note and storefront updates that follow
  // an add replace `result`, which would hide anything Shopify refused.
  let added: CartQueryDataReturn | undefined;

    switch (cartFormAction) {
    case CartForm.ACTIONS.LinesAdd: {
      const hadCart = Boolean(cart.getCartId());
      result = await cart.addLines(inputs.lines as CartLineInput[]);
      // The first add of a visit creates the cart. Shopify can create the
      // cart but leave the product out on that same call, so the drawer
      // showed an error and an empty cart until the shopper clicked again.
      // Do that second try here, once, only when the new cart came back
      // empty - so nothing can ever be added twice.
      if (
        !hadCart &&
        result?.cart?.id &&
        (result.cart.totalQuantity ?? 0) === 0
      ) {
        console.warn(
          "[cart] new cart came back empty, adding again",
          JSON.stringify({
            userErrors: result.userErrors,
            warnings: result.warnings,
            errors: result.errors,
          }),
        );
        const retry = await cart.addLines(inputs.lines as CartLineInput[], {
          cartId: result.cart.id,
        });
        if (retry?.cart?.id) {
          result = retry;
        }
      }
      added = result;
      if (inputs.cartNote) {
        const newNote = (inputs.cartNote as string).trim();
        const currentCart = await cart.get();
        let existingNotes = currentCart?.note ? currentCart.note.split("\n---\n").map(n => n.trim()) : [];
        existingNotes.push(newNote);
        
        // Ensure uniqueness to prevent infinite duplication
        existingNotes = Array.from(new Set(existingNotes)).filter(Boolean);
        
        const finalNote = existingNotes.join("\n---\n");
        result = await cart.updateNote(finalNote);
      }
      break;
    }
    case CartForm.ACTIONS.LinesUpdate:
      result = await cart.updateLines(inputs.lines as CartLineUpdateInput[]);
      break;
    case CartForm.ACTIONS.LinesRemove:
      result = await cart.removeLines(inputs.lineIds as string[]);
      break;
    case CartForm.ACTIONS.NoteUpdate: {
      const cartNote = inputs.cartNote as string;
      if (cartNote) {
        result = await cart.updateNote(cartNote);
      }
      break;
    }
    case CartForm.ACTIONS.DiscountCodesUpdate: {
      const formDiscountCode = inputs.discountCode;
      // User inputted discount code
      const discountCodes = (
        formDiscountCode ? [formDiscountCode] : []
      ) as string[];
      // Combine discount codes already applied on cart
      discountCodes.push(...(inputs.discountCodes as string[]));
      result = await cart.updateDiscountCodes(discountCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesUpdate: {
      const formGiftCardCode = inputs.giftCardCode;
      // User inputted gift card code
      const giftCardCodes = (
        formGiftCardCode ? [formGiftCardCode] : []
      ) as string[];
      // Combine gift card codes already applied on cart
      giftCardCodes.push(...inputs.giftCardCodes);
      result = await cart.updateGiftCardCodes(giftCardCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesRemove: {
      const giftCardIds = inputs.giftCardCodes as string[];
      result = await cart.removeGiftCardCodes(giftCardIds);
      break;
    }
    case CartForm.ACTIONS.BuyerIdentityUpdate:
      result = await cart.updateBuyerIdentity({
        ...(inputs.buyerIdentity as CartBuyerIdentityInput),
      });
      break;
    default:
      invariant(false, `${cartFormAction} cart action is not defined`);
  }

  /**
   * Tag the cart with the storefront domain and the shopper's ad click, so
   * the Shopify checkout pixel can send checkout and purchase events to the
   * right brand's GTM container and credit the sale to the ad.
   */
  if (cartFormAction === CartForm.ACTIONS.LinesAdd && result?.cart?.id) {
    const wanted = [
      { key: STOREFRONT_ATTRIBUTE, value: getStorefrontHost(request) },
      ...getAttributionAttributes(request),
    ];
    const existing = result.cart.attributes ?? [];
    const alreadyTagged = wanted.every((want) =>
      existing.some(
        (attribute) =>
          attribute.key === want.key && attribute.value === want.value,
      ),
    );
    if (!alreadyTagged) {
      const wantedKeys = new Set(wanted.map((want) => want.key));
      const tagged = await cart.updateAttributes([
        ...existing
          .filter((attribute) => !wantedKeys.has(attribute.key))
          .map((attribute) => ({
            key: attribute.key,
            value: attribute.value ?? "",
          })),
        ...wanted,
      ]);
      if (tagged?.cart?.id) {
        result = tagged;
      }
    }
  }

  /**
   * The Cart ID may change after each mutation. We need to update it each time in the session.
   */
  let headers = {};
  if (result?.cart?.id) {
    headers = cart.setCartId(result.cart.id);
  }

  const redirectTo = formData.get("redirectTo") ?? null;
  if (typeof redirectTo === "string" && isLocalPath(redirectTo)) {
    // status = 303;
    // headers.set("Location", redirectTo);
    return redirect(redirectTo);
  }

  const { cart: cartResult, errors } = result || {};
  // After an add, the add's own errors and warnings, so the cart drawer can
  // say why a product did not go in (out of stock, or not in the catalog of
  // the company a signed-in customer is buying for).
  const { userErrors, warnings } = (added ?? result ?? {}) as Partial<
    Pick<CartQueryDataReturn, "userErrors" | "warnings">
  >;

  return data(
    { cart: cartResult, userErrors, warnings, errors },
    { status, headers },
  );
}

export async function loader({ context }: LoaderFunctionArgs) {
  const { cart, storefront, weaverse } = context;
  const [cartData, theme] = await Promise.all([
    cart.get(),
    weaverse.loadThemeSettings(),
  ]);
  // loadThemeSettings returns { theme, ... }; the saved values live in .theme.
  const settings = (theme?.theme ?? {}) as {
    cartRecsEnabled?: boolean;
    cartRecsHeading?: string;
    cartRecsSource?: string;
    cartRecsCollection?: string;
  };

  return {
    cart: cartData,
    recsHeading: settings.cartRecsHeading || "More from our best sellers",
    // Deferred, so the cart itself never waits on the product list. A failed
    // lookup hides the section instead of taking the cart page down with it.
    featuredProducts: getCartRecommendations(storefront, settings).catch(
      () => null,
    ),
  };
}

/**
 * Products for the section below the cart, set per brand in Theme Settings
 * -> Cart. Brands share one Shopify catalog, so "best sellers" across every
 * product can show another brand's bottles; a collection keeps it on-brand.
 */
async function getCartRecommendations(
  storefront: LoaderFunctionArgs["context"]["storefront"],
  settings: {
    cartRecsEnabled?: boolean;
    cartRecsSource?: string;
    cartRecsCollection?: string;
  },
) {
  if (settings.cartRecsEnabled === false) {
    return null;
  }
  // Accept the handle however it is pasted: "wine-bottles",
  // "/wine-bottles", "/collections/wine-bottles" or the full URL.
  const handle = settings.cartRecsCollection
    ?.trim()
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "")
    .split("/")
    .pop();
  if (settings.cartRecsSource === "collection") {
    if (!handle) {
      return null;
    }
    const { collection } = await storefront.query(CART_RECS_COLLECTION_QUERY, {
      variables: {
        handle,
        country: storefront.i18n.country,
        language: storefront.i18n.language,
      },
    });
    return collection?.products?.nodes ?? null;
  }
  const { featuredProducts } = await getFeaturedProducts(storefront);
  return featuredProducts?.nodes ?? null;
}

const CART_RECS_COLLECTION_QUERY = `#graphql
  query cartRecsCollection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      products(first: 8, sortKey: BEST_SELLING) {
        nodes {
          ...ProductCard
        }
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
` as const;

export default function CartRoute() {
  const { cart, featuredProducts, recsHeading } =
    useLoaderData<typeof loader>();

  return (
    <>
      <Section width="fixed" verticalPadding="medium">
        <h1 className="h3 mb-8 text-center md:mb-16">
          Cart ({cart?.totalQuantity || 0})
        </h1>
        <CartMain layout="page" cart={cart} />
        <Analytics.CartView />
      </Section>
      <Suspense fallback={null}>
        <Await resolve={featuredProducts}>
          {(products) => {
            if (!products?.length) {
              return null;
            }
            return (
              <Section width="fixed" verticalPadding="large" gap={32}>
                <h2 className="h4 text-center">{recsHeading}</h2>
                <Swimlane className="gap-4">
                  {products.map((product: any) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      className="w-80 snap-start"
                    />
                  ))}
                </Swimlane>
              </Section>
            );
          }}
        </Await>
      </Suspense>
    </>
  );
}

/**
 * Validates that a url is local
 * @param url
 * @returns `true` if local `false`if external domain
 */
function isLocalPath(url: string) {
  try {
    // We don't want to redirect cross domain,
    // doing so could create fishing vulnerability
    // If `new URL()` succeeds, it's a fully qualified
    // url which is cross domain. If it fails, it's just
    // a path, which will be the current domain.
    new URL(url);
  } catch (e) {
    return true;
  }

  return false;
}
