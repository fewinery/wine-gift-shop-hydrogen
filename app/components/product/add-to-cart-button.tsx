import type {
  OptimisticCartLineInput,
  ShopifyAddToCartPayload,
  ShopifyPageViewPayload,
} from "@shopify/hydrogen";
import {
  AnalyticsEventName,
  CartForm,
  getClientBrowserParameters,
  sendShopifyAnalytics,
} from "@shopify/hydrogen";
import { useEffect, useMemo, useRef } from "react";
import type { FetcherWithComponents } from "react-router";
import { useMatches } from "react-router";
import { Button } from "~/components/button";
import { useCartDrawerStore } from "~/components/cart/store";
import { Spinner } from "~/components/spinner";
import { cn } from "~/utils/cn";
import { DEFAULT_LOCALE } from "~/utils/const";

export function AddToCartButton({
  children,
  lines,
  className = "",
  width = "full",
  disabled,
  analytics,
  note,
  ...props
}: {
  children: React.ReactNode;
  lines: OptimisticCartLineInput[];
  className?: string;
  width?: "auto" | "full";
  disabled?: boolean;
  analytics?: unknown;
  note?: string;
  [key: string]: any;
}) {
  return (
    <CartForm
      route="/cart"
      inputs={{ lines, cartNote: note }}
      action={CartForm.ACTIONS.LinesAdd}
    >
      {(fetcher: FetcherWithComponents<any>) => (
        <AddToCartButtonContent
          fetcher={fetcher}
          disabled={disabled}
          className={className}
          analytics={analytics}
          {...props}
        >
          {children}
        </AddToCartButtonContent>
      )}
    </CartForm>
  );
}

/**
 * Whether Shopify refused the add, going by what the cart action returns:
 * user errors, or a warning about the product itself (out of stock, not
 * enough stock, not available to this buyer). Discount warnings are not
 * about the add and do not count.
 */
function addWasRefused(data: unknown): boolean {
  const result = data as
    | {
        userErrors?: unknown[] | null;
        warnings?: Array<{ code?: string | null } | null> | null;
        errors?: unknown[] | null;
      }
    | null
    | undefined;
  if (!result) {
    return false;
  }
  if (
    (result.userErrors?.length ?? 0) > 0 ||
    (result.errors?.length ?? 0) > 0
  ) {
    return true;
  }
  return (result.warnings ?? []).some((warning) => {
    const code = warning?.code ?? "";
    return code.startsWith("MERCHANDISE_") || code.startsWith("PRODUCT_");
  });
}

function AddToCartButtonContent({
  fetcher,
  children,
  disabled,
  className,
  analytics,
  ...props
}: {
  fetcher: FetcherWithComponents<any>;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
  analytics?: unknown;
  [key: string]: any;
}) {
  const { open: openCartDrawer, setAddFailed } = useCartDrawerStore();
  const prevStateRef = useRef<"idle" | "submitting" | "loading">("idle");
  const isLoading = fetcher.state !== "idle";

  useEffect(() => {
    if (prevStateRef.current !== "idle" && fetcher.state === "idle") {
      setAddFailed(addWasRefused(fetcher.data));
      openCartDrawer();
    }
    prevStateRef.current = fetcher.state;
  }, [fetcher.state, fetcher.data, openCartDrawer, setAddFailed]);

  return (
    <AddToCartAnalytics fetcher={fetcher}>
      <input type="hidden" name="analytics" value={JSON.stringify(analytics)} />
      <Button
        type="submit"
        className={cn("relative", className)}
        disabled={disabled ?? isLoading}
        {...props}
      >
        <span className={cn(isLoading && "invisible")}>
          {children || "Add to cart"}
        </span>
        {isLoading && <Spinner className="z-0" size={20} duration={400} />}
      </Button>
    </AddToCartAnalytics>
  );
}

function usePageAnalytics({ hasUserConsent }: { hasUserConsent: boolean }) {
  const matches = useMatches();

  return useMemo(() => {
    const data: Record<string, unknown> = {};
    for (const match of matches) {
      const eventData = match?.data as Record<string, unknown>;
      if (eventData) {
        if (eventData.analytics) {
          Object.assign(data, eventData.analytics);
        }
        const selectedLocale =
          (eventData.selectedLocale as typeof DEFAULT_LOCALE) || DEFAULT_LOCALE;
        Object.assign(data, {
          currency: selectedLocale.currency,
          acceptedLanguage: selectedLocale.language,
        });
      }
    }

    return {
      ...data,
      hasUserConsent,
    } as unknown as ShopifyPageViewPayload;
  }, [matches, hasUserConsent]);
}

function AddToCartAnalytics({
  fetcher,
  children,
}: {
  fetcher: FetcherWithComponents<any>;
  children: React.ReactNode;
}) {
  const fetcherData = fetcher.data;
  const formData = fetcher.formData;
  const pageAnalytics = usePageAnalytics({ hasUserConsent: true });

  useEffect(() => {
    if (formData) {
      const cartData: Record<string, unknown> = {};
      const cartInputs = CartForm.getFormInput(formData);

      try {
        if (cartInputs.inputs.analytics) {
          const dataInForm: unknown = JSON.parse(
            String(cartInputs.inputs.analytics),
          );
          Object.assign(cartData, dataInForm);
        }
      } catch {
        // do nothing
      }

      if (Object.keys(cartData).length && fetcherData) {
        const addToCartPayload: ShopifyAddToCartPayload = {
          ...getClientBrowserParameters(),
          ...pageAnalytics,
          ...cartData,
          cartId: fetcherData.cart.id,
        };

        sendShopifyAnalytics({
          eventName: AnalyticsEventName.ADD_TO_CART,
          payload: addToCartPayload,
        });
      }
    }
  }, [fetcherData, formData, pageAnalytics]);

  return <>{children}</>;
}
