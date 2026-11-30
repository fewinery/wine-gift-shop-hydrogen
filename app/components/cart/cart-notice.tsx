import clsx from "clsx";
import { useRouteLoaderData } from "react-router";
import { Banner } from "~/components/banner";
import type { RootLoader } from "~/root";
import type { CartLayoutType } from "~/types/others";
import { cartCompanyName, isCompanyCart } from "~/utils/cart-company";
import { useCartDrawerStore } from "./store";

/**
 * A line at the top of the cart when something stops products going in.
 *
 * - The last add to cart was refused. Without this the drawer opened looking
 *   empty, as if the button had not worked.
 * - The shopper is signed in with a company (B2B) account, so the cart only
 *   accepts that company's catalog. On a storefront built for company
 *   buyers this is expected, and the "Ordering for" bar already says so.
 */
export function CartNotice({
  cart,
  layout,
}: {
  cart: unknown;
  layout: CartLayoutType;
}) {
  const addFailed = useCartDrawerStore((state) => state.addFailed);
  const root = useRouteLoaderData<RootLoader>("root");
  const companyLimits = isCompanyCart(cart) && root?.b2bStorefront !== true;

  if (!(addFailed || companyLimits)) {
    return null;
  }

  const name = cartCompanyName(cart);
  const account = name ? `your company account (${name})` : "a company account";
  const wayOut = "sign out and shop as a guest or with a personal account.";

  let message: string;
  if (companyLimits && addFailed) {
    message = `We couldn't add that product. You're signed in with ${account}, which can only buy products from your company's catalog. To buy it, ${wayOut}`;
  } else if (companyLimits) {
    message = `You're signed in with ${account}, so only products from your company's catalog can be added. To buy anything else, ${wayOut}`;
  } else {
    message =
      "We couldn't add that to your cart. It may be out of stock or not available right now.";
  }

  return (
    <div
      className={clsx(
        layout === "drawer" && "px-4",
        layout === "page" && "mx-auto mb-6 w-full max-w-(--page-width)",
      )}
    >
      <Banner
        variant={addFailed ? "error" : "info"}
        role={addFailed ? "alert" : "status"}
        className="text-left text-sm leading-snug"
      >
        {message}
      </Banner>
    </div>
  );
}
