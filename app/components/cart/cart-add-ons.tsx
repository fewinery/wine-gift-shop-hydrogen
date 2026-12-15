import { CartForm, type OptimisticCart } from "@shopify/hydrogen";
import { useThemeSettings } from "@weaverse/hydrogen";
import { useEffect, useMemo, useState } from "react";
import { useFetcher } from "react-router";
import type { CartApiQueryFragment } from "storefront-api.generated";
import {
  type MerchProduct,
  type MerchSelection,
  MerchUpsellPicker,
} from "~/components/product/merch-upsell";
import { usePrefixPathWithLocale } from "~/hooks/use-prefix-path-with-locale";
import {
  attributeValue,
  CART_WOOD_CARD_KEY,
  type CartAddOnsData,
  GIFT_FROM_KEY,
  GIFT_FROM_MAX,
  GIFT_MESSAGE_KEY,
  GIFT_MESSAGE_MAX,
  GIFT_TO_KEY,
  GIFT_TO_MAX,
  giftMessageMissing,
  isCartWoodCard,
} from "~/utils/cart-add-ons";
import { cn } from "~/utils/cn";
import { GIFT_NOTE_TEXT } from "~/utils/gift-note";

type Cart = OptimisticCart<CartApiQueryFragment>;
type Line = Cart["lines"]["nodes"][number];

const HEADING_CLASS = "font-bold text-body text-sm uppercase tracking-wide";
const INPUT_CLASS =
  "w-full border border-line bg-white px-3 py-2 text-neutral-900 text-sm outline-none transition-colors placeholder:text-neutral-500 focus:border-black";

function productIdOf(line: Line) {
  return line.merchandise?.product?.id ?? "";
}

/** Sends one cart change, the same way the cart's own forms do. */
function useCartChange() {
  const fetcher = useFetcher({ key: "cart-add-ons-change" });
  return {
    busy: fetcher.state !== "idle",
    send(action: string, inputs: Record<string, unknown>) {
      fetcher.submit(
        { [CartForm.INPUT_NAME]: JSON.stringify({ action, inputs }) },
        { method: "POST", action: "/cart" },
      );
    },
  };
}

/**
 * Promotions that apply to this cart. The text and the condition (a
 * collection, a product or a tag, and how many) are set per brand in Theme
 * settings -> Cart; the server decides which ones the cart meets.
 */
function Banners({ banners }: { banners: CartAddOnsData["banners"] }) {
  if (banners.length === 0) {
    return null;
  }
  return (
    <div className="space-y-3">
      {banners.map((banner) => (
        <div
          key={`${banner.heading}|${banner.text}`}
          className="space-y-1 border border-line bg-neutral-50 p-4 text-sm"
        >
          {banner.heading && (
            <p className="font-semibold text-body">{banner.heading}</p>
          )}
          {banner.text && (
            <p className="whitespace-pre-line text-body">{banner.text}</p>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * The merch row, counted against the cart itself: Add puts one in the cart
 * and turns into a stepper that raises or lowers the cart's quantity.
 */
function MerchRow({
  heading,
  products,
  lines,
}: {
  heading: string;
  products: MerchProduct[];
  lines: Line[];
}) {
  const change = useCartChange();

  // What the cart holds of each merch product (not counting wood cards).
  const fromCart = useMemo(() => {
    const selection: MerchSelection = {};
    for (const product of products) {
      const matching = lines.filter(
        (line) =>
          productIdOf(line) === product.id && !isCartWoodCard(line.attributes),
      );
      if (matching.length > 0) {
        selection[product.id] = {
          variantId: matching[0].merchandise.id,
          quantity: matching.reduce((sum, line) => sum + line.quantity, 0),
        };
      }
    }
    return selection;
  }, [products, lines]);

  // Shown straight away while the cart catches up, then dropped once the
  // cart itself says what it holds.
  const [pending, setPending] = useState<MerchSelection | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset whenever the cart's answer changes
  useEffect(() => {
    setPending(null);
  }, [fromCart]);

  function onChange(next: MerchSelection) {
    setPending(next);
    for (const product of products) {
      const before = fromCart[product.id];
      const after = next[product.id];
      if (
        before?.quantity === after?.quantity &&
        before?.variantId === after?.variantId
      ) {
        continue;
      }
      const productLines = lines.filter(
        (line) =>
          productIdOf(line) === product.id && !isCartWoodCard(line.attributes),
      );
      if (!after || after.quantity <= 0) {
        change.send(CartForm.ACTIONS.LinesRemove, {
          lineIds: productLines.map((line) => line.id),
        });
      } else if (productLines.length === 0) {
        change.send(CartForm.ACTIONS.LinesAdd, {
          lines: [{ merchandiseId: after.variantId, quantity: after.quantity }],
        });
      } else {
        // One line carries the count; a colour change moves it to the new
        // variant rather than adding a second line.
        change.send(CartForm.ACTIONS.LinesUpdate, {
          lines: [
            {
              id: productLines[0].id,
              merchandiseId: after.variantId,
              quantity: after.quantity,
            },
          ],
        });
      }
      // A tile changes one thing at a time.
      return;
    }
  }

  return (
    <MerchUpsellPicker
      heading={heading}
      products={products}
      selection={pending ?? fromCart}
      onChange={onChange}
    />
  );
}

/** One wood card at a time: once a card is in the cart, the row steps aside
 * for its gift message. */
function WoodCardRow({
  heading,
  cards,
}: {
  heading: string;
  cards: MerchProduct[];
}) {
  const change = useCartChange();
  return (
    <div className="space-y-3">
      <p className={HEADING_CLASS}>{heading}</p>
      <div className="flex min-w-0 snap-x gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {cards.map((card) => {
          const variant = card.variants?.nodes?.find(
            (item) => item.availableForSale,
          );
          const image = card.featuredImage;
          return (
            <div
              key={card.id}
              className={cn(
                "flex w-[130px] shrink-0 snap-start flex-col border-2 border-neutral-300 p-2",
                !variant && "opacity-50",
              )}
            >
              {image?.url && (
                <img
                  src={image.url}
                  alt={image.altText ?? card.title}
                  width={260}
                  height={260}
                  className="mb-2 aspect-square w-full object-cover"
                />
              )}
              <p className="font-semibold text-neutral-900 text-sm">
                {card.title}
              </p>
              {variant?.price && (
                <p className="mt-1 text-neutral-600 text-sm">
                  ${variant.price.amount}
                </p>
              )}
              <div className="mt-auto pt-2">
                <button
                  type="button"
                  disabled={!variant || change.busy}
                  onClick={() =>
                    variant &&
                    change.send(CartForm.ACTIONS.LinesAdd, {
                      lines: [
                        {
                          merchandiseId: variant.id,
                          quantity: 1,
                          attributes: [{ key: CART_WOOD_CARD_KEY, value: "1" }],
                        },
                      ],
                    })
                  }
                  className="w-full border border-neutral-400 px-3 py-2 text-sm transition-colors hover:border-black hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {variant ? "Add" : "Sold out"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * The gift message for a wood card added from the cart. It is saved on the
 * card's own line, the same To / From / Message the product page writes,
 * and checkout waits until all three are filled.
 */
function WoodCardMessage({ line }: { line: Line }) {
  const change = useCartChange();
  const saved = {
    to: attributeValue(line.attributes, GIFT_TO_KEY),
    from: attributeValue(line.attributes, GIFT_FROM_KEY),
    message: attributeValue(line.attributes, GIFT_MESSAGE_KEY),
  };
  const [fields, setFields] = useState(saved);
  const complete = Boolean(
    fields.to.trim() && fields.from.trim() && fields.message.trim(),
  );
  const unchanged =
    fields.to.trim() === saved.to &&
    fields.from.trim() === saved.from &&
    fields.message.trim() === saved.message;
  const isSaved = unchanged && !giftMessageMissing(line.attributes);

  function save() {
    const kept = (line.attributes ?? []).filter(
      (attribute) =>
        attribute?.key &&
        ![GIFT_TO_KEY, GIFT_FROM_KEY, GIFT_MESSAGE_KEY].includes(attribute.key),
    );
    change.send(CartForm.ACTIONS.LinesUpdate, {
      lines: [
        {
          id: line.id,
          quantity: line.quantity,
          attributes: [
            ...kept.map((attribute) => ({
              key: attribute.key,
              value: attribute.value ?? "",
            })),
            { key: GIFT_TO_KEY, value: fields.to.trim() },
            { key: GIFT_FROM_KEY, value: fields.from.trim() },
            { key: GIFT_MESSAGE_KEY, value: fields.message.trim() },
          ],
        },
      ],
    });
  }

  const title = line.merchandise?.product?.title ?? "your wood card";

  return (
    <div className="space-y-3 border border-line p-4">
      <p className={HEADING_CLASS}>Gift message for {title}</p>
      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1 text-sm">
          <span className="block font-bold text-xs uppercase tracking-wide">
            To <span className="text-red-600">*</span>
          </span>
          <input
            type="text"
            maxLength={GIFT_TO_MAX}
            placeholder="Recipient name"
            value={fields.to}
            onChange={(event) =>
              setFields((current) => ({ ...current, to: event.target.value }))
            }
            className={INPUT_CLASS}
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="block font-bold text-xs uppercase tracking-wide">
            From <span className="text-red-600">*</span>
          </span>
          <input
            type="text"
            maxLength={GIFT_FROM_MAX}
            placeholder="Your name"
            value={fields.from}
            onChange={(event) =>
              setFields((current) => ({ ...current, from: event.target.value }))
            }
            className={INPUT_CLASS}
          />
        </label>
      </div>
      <label className="block space-y-1 text-sm">
        <span className="block font-bold text-xs uppercase tracking-wide">
          Message <span className="text-red-600">*</span>
        </span>
        <textarea
          rows={3}
          maxLength={GIFT_MESSAGE_MAX}
          placeholder="Write a personal message..."
          value={fields.message}
          onChange={(event) =>
            setFields((current) => ({
              ...current,
              message: event.target.value,
            }))
          }
          className={cn(INPUT_CLASS, "resize-none")}
        />
        <span className="block text-right text-neutral-500 text-xs">
          {fields.message.length}/{GIFT_MESSAGE_MAX}
        </span>
      </label>
      <div className="flex items-center justify-between gap-3">
        <p className="text-neutral-600 text-xs italic">{GIFT_NOTE_TEXT}</p>
        <button
          type="button"
          disabled={!complete || unchanged || change.busy}
          onClick={save}
          className="shrink-0 border border-black px-4 py-2 text-sm transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isSaved ? "Saved" : "Save message"}
        </button>
      </div>
    </div>
  );
}

/**
 * The cart's add-ons: banners, merch and a wood card, drawn from what is in
 * the cart. Off unless the brand turns it on in Theme settings -> Cart, so
 * every other storefront renders nothing here.
 */
export function CartAddOns({ cart }: { cart: Cart }) {
  const { cartAddOnsEnabled, cartMerchHeading, cartWoodCardHeading } =
    useThemeSettings();
  const enabled = cartAddOnsEnabled === true;
  const endpoint = usePrefixPathWithLocale("/api/cart-add-ons");
  const addOns = useFetcher<CartAddOnsData>({ key: "cart-add-ons" });
  const lines = cart?.lines?.nodes ?? [];

  // Ask again only when the set of products changes, not on every quantity
  // change: that is all the answer depends on.
  const productKey = [...new Set(lines.map(productIdOf).filter(Boolean))]
    .sort()
    .join(",");
  // biome-ignore lint/correctness/useExhaustiveDependencies: load only when the products change
  useEffect(() => {
    if (enabled && productKey) {
      addOns.load(endpoint);
    }
  }, [enabled, productKey, endpoint]);

  if (!(enabled && productKey && addOns.data)) {
    return null;
  }

  const { banners, merch, woodCards } = addOns.data;
  const woodCardIds = new Set(woodCards.map((card) => card.id));
  // Merch that is also a wood card is offered as a wood card only.
  const merchOnly = merch.filter((product) => !woodCardIds.has(product.id));
  const hasWoodCard = lines.some(
    (line) =>
      woodCardIds.has(productIdOf(line)) || isCartWoodCard(line.attributes),
  );
  const messageLines = lines.filter((line) => isCartWoodCard(line.attributes));

  if (
    banners.length === 0 &&
    merchOnly.length === 0 &&
    woodCards.length === 0 &&
    messageLines.length === 0
  ) {
    return null;
  }

  return (
    <div className="space-y-6 border-line border-t px-4 pt-6">
      <Banners banners={banners} />
      {merchOnly.length > 0 && (
        <MerchRow
          heading={cartMerchHeading || "Complete your gift"}
          products={merchOnly}
          lines={lines}
        />
      )}
      {messageLines.map((line) => (
        <WoodCardMessage key={line.id} line={line} />
      ))}
      {woodCards.length > 0 && !hasWoodCard && (
        <WoodCardRow
          heading={cartWoodCardHeading || "Add a wood gift card"}
          cards={woodCards}
        />
      )}
    </div>
  );
}
