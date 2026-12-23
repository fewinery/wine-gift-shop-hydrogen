import {
  getAdjacentAndFirstAvailableVariants,
  ShopPayButton,
  useOptimisticVariant,
} from "@shopify/hydrogen";
import { createSchema, type HydrogenComponentProps } from "@weaverse/hydrogen";
import { useEffect, useRef, useState } from "react";
import { useLoaderData } from "react-router";
import { Link } from "~/components/link";
import { ScrollArrow } from "~/components/product/add-stepper";
import { AddToCartButton } from "~/components/product/add-to-cart-button";
import { hidesClubMessages } from "~/components/product/club-member-price";
import {
  GiftCardRecipientForm,
  useGiftCardRecipient,
} from "~/components/product/gift-card-recipient-form";
import {
  getMerchLines,
  type MerchProduct,
  type MerchSelection,
  MerchUpsellPicker,
} from "~/components/product/merch-upsell";
import { useWinePicker, WinePicker } from "~/components/product/wine-picker";
import type { loader as productRouteLoader } from "~/routes/products/product";
import { toBundleLines } from "~/utils/bundle";
import { cn } from "~/utils/cn";
import { isCombinedListing } from "~/utils/combined-listings";
import { GIFT_NOTE_TEXT } from "~/utils/gift-note";
import { useProductQuantity } from "./product-quantity-selector";

const GIFT_PACKAGE_TAG = "gift-package";

interface GiftFields {
  to: string;
  from: string;
  message: string;
}

interface ProductATCButtonsProps extends HydrogenComponentProps {
  ref: React.Ref<HTMLDivElement>;
  addToCartText: string;
  addBundleToCartText: string;
  soldOutText: string;
  showShopPayButton: boolean;
  showSecondaryButton: boolean;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  buttonClassName?: string;
  merchHeading: string;
  woodCardHeading: string;
  winePickerHeading: string;
  winePickerAddText: string;
  merchArrows?: boolean;
  merchBoxWidth?: number;
  merchSpacing?: number;
  woodCardArrows?: boolean;
  woodCardBoxWidth?: number;
  woodCardSpacing?: number;
  giftCardRecipientShow?: boolean;
  giftCardRecipientLabel?: string;
  giftCardRecipientSelfNote?: string;
  giftCardRecipientSchedule?: boolean;
}

/** Whether the To / From / Message gift note applies. A gift card with the
 * recipient form uses that instead, so the two never both show. */
function showsGiftNote(tags: string[] | undefined, recipientForm: boolean) {
  return !recipientForm && Boolean(tags?.includes(GIFT_PACKAGE_TAG));
}

/** Inline width for an add-on box, or nothing to keep the standard size. */
function boxWidthStyle(width?: number) {
  return width ? { width: `${width}px` } : undefined;
}

/** The wood card box's standard share of the row, used when no width is set
 * in the editor. It grows with the screen. */
function woodBoxClass(width?: number) {
  return width ? "" : "w-[42%] sm:w-[34%] lg:w-[23%] xl:w-[18%]";
}

/** A wood card arrow, unless the editor has switched them off. Shoppers can
 * still swipe the row either way. */
function WoodCardArrow({
  show,
  direction,
  disabled,
  onClick,
}: {
  show: boolean;
  direction: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  if (!show) {
    return null;
  }
  return (
    <ScrollArrow
      direction={direction}
      label={direction === "prev" ? "Previous wood cards" : "Next wood cards"}
      disabled={disabled}
      onClick={onClick}
    />
  );
}

/** Inline gap for an add-on row, or nothing to keep the standard 12px. */
function rowGapStyle(spacing?: number) {
  return typeof spacing === "number" ? { gap: `${spacing}px` } : undefined;
}

export default function ProductATCButtons(props: ProductATCButtonsProps) {
  const {
    ref,
    addToCartText,
    addBundleToCartText,
    soldOutText,
    showShopPayButton,
    showSecondaryButton,
    secondaryButtonText,
    secondaryButtonLink,
    buttonClassName,
    merchHeading,
    woodCardHeading,
    winePickerHeading,
    winePickerAddText,
    merchArrows,
    merchBoxWidth,
    merchSpacing,
    woodCardArrows,
    woodCardBoxWidth,
    woodCardSpacing,
    giftCardRecipientShow,
    giftCardRecipientLabel,
    giftCardRecipientSelfNote,
    giftCardRecipientSchedule,
    ...rest
  } = props;
  // Sections saved before these settings existed have no value for them, so
  // empty means "as before": arrows on, standard box size, 12px apart.
  const showWoodCardArrows = woodCardArrows !== false;
  // A set width from the editor, or the standard share of the row that grows
  // with the screen.
  const woodBoxStyle = boxWidthStyle(woodCardBoxWidth);
  const woodBoxSize = woodBoxClass(woodCardBoxWidth);
  const { product, storeDomain } = useLoaderData<typeof productRouteLoader>();
  const [quantity] = useProductQuantity(product?.handle);
  const giftNoteText = GIFT_NOTE_TEXT;

  const [isGift, setIsGift] = useState(false);
  const [giftFields, setGiftFields] = useState<GiftFields>({
    to: "",
    from: "",
    message: "",
  });
  // Gift cards tagged gift-card-recipient get the recipient form instead of
  // the To / From / Message gift note, so the two never both show.
  const giftCard = useGiftCardRecipient(product?.tags, {
    show: giftCardRecipientShow,
    label: giftCardRecipientLabel,
    selfNote: giftCardRecipientSelfNote,
    allowSchedule: giftCardRecipientSchedule,
  });

  const upsellFields = product?.upsellConfiguration?.reference?.fields ?? [];

  const upsellActive =
    upsellFields.find((field) => field.key === "active")?.value === "true";

  const woodCards =
    upsellFields.find((field) => field.key === "wood_cards")?.references
      ?.nodes ?? [];

  const hasWoodCardsUpsell = upsellActive && woodCards.length > 0;

  // Merch lives in its own metafield so it can vary per product without
  // disturbing the wood card entry, which is shared across many products.
  const merchFields = (product as any)?.merchUpsell?.reference?.fields ?? [];
  const merchActive =
    merchFields.find((field: any) => field.key === "active")?.value === "true";
  const merchProducts = (merchFields.find((field: any) => field.key === "merch")
    ?.references?.nodes ?? []) as MerchProduct[];
  const hasMerchUpsell = merchActive && merchProducts.length > 0;
  const [merchSelection, setMerchSelection] = useState<MerchSelection>({});
  const merchLines = getMerchLines(merchProducts, merchSelection);

  // Read before the picker: the number of bottles can live on the variant, so
  // switching size has to change the target without a page load.
  const selectedVariant = useOptimisticVariant(
    product?.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  // The prebuilt packages' add-on. It reads its own two metafields, so a
  // product without them behaves exactly as it does today.
  const wine = useWinePicker(product, product?.handle, selectedVariant);

  const [selectedWoodCardId, setSelectedWoodCardId] = useState<string | null>(
    null,
  );

  const woodCardsScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  function updateWoodCardScrollState() {
    const container = woodCardsScrollRef.current;
    if (!container) return;
    setCanScrollPrev(container.scrollLeft > 4);
    setCanScrollNext(
      container.scrollLeft + container.clientWidth < container.scrollWidth - 4,
    );
  }

  function scrollWoodCards(direction: "prev" | "next") {
    const container = woodCardsScrollRef.current;
    if (!container) return;
    const amount = container.clientWidth * 0.75;
    container.scrollBy({
      left: direction === "prev" ? -amount : amount,
      behavior: "smooth",
    });
  }

  useEffect(() => {
    if (!hasWoodCardsUpsell) return;
    updateWoodCardScrollState();
    const container = woodCardsScrollRef.current;
    if (!container) return;
    container.addEventListener("scroll", updateWoodCardScrollState, {
      passive: true,
    });
    window.addEventListener("resize", updateWoodCardScrollState);
    return () => {
      container.removeEventListener("scroll", updateWoodCardScrollState);
      window.removeEventListener("resize", updateWoodCardScrollState);
    };
  }, [hasWoodCardsUpsell, woodCards.length]);

  const selectedWoodCard = woodCards.find(
    (woodCard) => woodCard.id === selectedWoodCardId,
  );

  const selectedWoodCardVariant = selectedWoodCard?.variants?.nodes?.find(
    (variant) => variant.availableForSale,
  );

  const combinedListing = isCombinedListing(product);
  const isBundle = Boolean(product?.isBundle?.requiresComponents);
  const isGiftPackage = showsGiftNote(product?.tags, giftCard.tagged);

  if (!product || combinedListing) {
    return null;
  }

  let atcButtonText = "Add to cart";
  if (selectedVariant.availableForSale) {
    atcButtonText = isBundle ? addBundleToCartText : addToCartText;
  } else {
    atcButtonText = soldOutText;
  }

  const giftProperties =
    !hasWoodCardsUpsell && isGiftPackage && isGift
      ? [
          { key: "To", value: giftFields.to },
          { key: "From", value: giftFields.from },
          { key: "Message", value: giftFields.message },
        ]
      : undefined;

  const woodCardGiftProperties =
    hasWoodCardsUpsell && selectedWoodCardId
      ? [
          { key: "To", value: giftFields.to },
          { key: "From", value: giftFields.from },
          { key: "Message", value: giftFields.message },
        ]
      : undefined;

  const isGiftFieldsValid = hasWoodCardsUpsell
    ? !selectedWoodCardId ||
      Boolean(
        giftFields.to.trim() &&
          giftFields.from.trim() &&
          giftFields.message.trim(),
      )
    : !isGiftPackage ||
      !isGift ||
      Boolean(
        giftFields.to.trim() &&
          giftFields.from.trim() &&
          giftFields.message.trim(),
      );

  const giftNote =
    !hasWoodCardsUpsell && isGiftPackage && isGift && isGiftFieldsValid
      ? `[${product.title}] Gift - To: ${giftFields.to.trim()}, From: ${giftFields.from.trim()}, Message: ${giftFields.message.trim()}`
      : undefined;

  // Everything this click adds, as one kit holds it: the product itself,
  // then the wines, wood card and merch chosen with it.
  const kitLines = [
    {
      merchandiseId: selectedVariant?.id,
      quantity: 1,
      selectedVariant,
      ...(giftProperties || wine.attributes
        ? {
            attributes: [...(giftProperties ?? []), ...(wine.attributes ?? [])],
          }
        : {}),
      ...giftCard.lineProps,
    },
    ...wine.lines,
    ...(selectedWoodCardVariant
      ? [
          {
            merchandiseId: selectedWoodCardVariant.id,
            quantity: 1,
            ...(woodCardGiftProperties && {
              attributes: woodCardGiftProperties,
            }),
          },
        ]
      : []),
    // Merch carries no gift properties: it never turns on the message
    // fields, so there is nothing to attach.
    ...merchLines,
  ];
  // A product set to "add as one bundle" (its custom.add_as_bundle
  // metafield) keeps those pieces together in the cart, and the quantity
  // box counts whole kits. Any other product adds them as separate items,
  // with the quantity on the product alone, exactly as before.
  const addAsBundle =
    (product as { addAsBundle?: { value?: string | null } | null }).addAsBundle
      ?.value === "true";
  const cartLines =
    addAsBundle && kitLines.length > 1
      ? toBundleLines(kitLines, product.title, quantity)
      : [{ ...kitLines[0], quantity }, ...kitLines.slice(1)];

  return (
    <div ref={ref} {...rest} className="min-w-0 space-y-4 empty:hidden">
      {wine.enabled && (
        <WinePicker
          heading={winePickerHeading || "CHOOSE YOUR WINES"}
          addLabel={winePickerAddText || "Add"}
          tabs={wine.tabs}
          required={wine.required}
          selection={wine.selection}
          onChange={wine.setSelection}
        />
      )}

      {hasMerchUpsell && (
        <MerchUpsellPicker
          heading={merchHeading || "ADD A MERCH"}
          products={merchProducts}
          selection={merchSelection}
          onChange={setMerchSelection}
          arrows={merchArrows !== false}
          boxWidth={merchBoxWidth}
          spacing={merchSpacing}
        />
      )}

      {hasWoodCardsUpsell && (
        <div className="space-y-4">
          <p className="text-sm font-bold uppercase tracking-wide text-neutral-900">
            {woodCardHeading || "IS THIS A GIFT? CONSIDER ADDING A WOOD CARD"}
          </p>

          <div className="flex min-w-0 items-center gap-2">
            <WoodCardArrow
              show={showWoodCardArrows}
              direction="prev"
              disabled={!canScrollPrev}
              onClick={() => scrollWoodCards("prev")}
            />

            <div
              ref={woodCardsScrollRef}
              className="flex min-w-0 flex-1 snap-x gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              style={rowGapStyle(woodCardSpacing)}
            >
              {woodCards.map((woodCard) => {
                const isSelected = selectedWoodCardId === woodCard.id;
                const variant = woodCard.variants?.nodes?.find(
                  (item) => item.availableForSale,
                );

                return (
                  <button
                    key={woodCard.id}
                    type="button"
                    onClick={() =>
                      setSelectedWoodCardId(isSelected ? null : woodCard.id)
                    }
                    disabled={!variant}
                    className={cn(
                      // border-2 on every state, selected or not, so picking a
                      // card never nudges the row by a pixel. The selected
                      // stroke uses the Add to cart button's own colour.
                      "shrink-0 snap-start border-2 p-2 text-left transition-colors",
                      woodBoxSize,
                      isSelected
                        ? "border-(--btn-primary-bg)"
                        : "border-neutral-300 hover:border-neutral-600",
                      !variant && "cursor-not-allowed opacity-50",
                    )}
                    style={woodBoxStyle}
                  >
                    {woodCard.featuredImage?.url && (
                      <img
                        src={woodCard.featuredImage.url}
                        alt={woodCard.featuredImage.altText ?? woodCard.title}
                        className="mb-2 aspect-square w-full object-cover"
                      />
                    )}

                    <p className="text-sm font-semibold text-neutral-900">
                      {woodCard.title}
                    </p>

                    {variant && (
                      <p className="mt-1 text-sm text-neutral-600">
                        ${variant.price.amount}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            <WoodCardArrow
              show={showWoodCardArrows}
              direction="next"
              disabled={!canScrollNext}
              onClick={() => scrollWoodCards("next")}
            />
          </div>
        </div>
      )}

      {hasWoodCardsUpsell && selectedWoodCardId && (
        <div className="space-y-4 border border-neutral-400 p-4">
          <p className="text-sm font-bold uppercase tracking-wide text-neutral-900">
            GIFT MESSAGE
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="wood-card-gift-to"
                className="block text-xs font-bold uppercase tracking-wide text-neutral-900"
              >
                TO <span className="text-red-500">*</span>
              </label>
              <input
                id="wood-card-gift-to"
                type="text"
                maxLength={20}
                placeholder="Recipient name"
                value={giftFields.to}
                onChange={(e) =>
                  setGiftFields((f) => ({ ...f, to: e.target.value }))
                }
                className="w-full border border-neutral-400 px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-black placeholder:text-neutral-500"
              />
              <div className="text-right text-sm text-neutral-500">
                {giftFields.to.length}/20
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="wood-card-gift-from"
                className="block text-xs font-bold uppercase tracking-wide text-neutral-900"
              >
                FROM <span className="text-red-500">*</span>
              </label>
              <input
                id="wood-card-gift-from"
                type="text"
                maxLength={20}
                placeholder="Your name"
                value={giftFields.from}
                onChange={(e) =>
                  setGiftFields((f) => ({ ...f, from: e.target.value }))
                }
                className="w-full border border-neutral-400 px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-black placeholder:text-neutral-500"
              />
              <div className="text-right text-sm text-neutral-500">
                {giftFields.from.length}/20
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="wood-card-gift-message"
              className="block text-xs font-bold uppercase tracking-wide text-neutral-900"
            >
              MESSAGE <span className="text-red-500">*</span>
            </label>
            <textarea
              id="wood-card-gift-message"
              rows={4}
              maxLength={100}
              placeholder="Write a personal message..."
              value={giftFields.message}
              onChange={(e) =>
                setGiftFields((f) => ({ ...f, message: e.target.value }))
              }
              className="w-full resize-none border border-neutral-400 px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-black placeholder:text-neutral-500"
            />
            <div className="text-right text-sm text-neutral-500">
              {giftFields.message.length}/100
            </div>
          </div>

          {giftNoteText && (
            <div className="border-t border-neutral-200 pt-3 italic text-neutral-700">
              {giftNoteText}
            </div>
          )}
        </div>
      )}

      {isGiftPackage && !hasWoodCardsUpsell && (
        <div className="space-y-4">
          <label className="flex cursor-pointer select-none items-center gap-2">
            <input
              type="checkbox"
              checked={isGift}
              onChange={(e) => setIsGift(e.target.checked)}
              className="h-4 w-4 rounded-none border border-neutral-400 accent-black focus:ring-0 focus:ring-offset-0"
            />
            <span className="text-sm font-semibold uppercase tracking-wide text-neutral-900">
              Is this a gift?
            </span>
          </label>

          {isGift && (
            <div className="space-y-4 border border-neutral-400 p-4">
              <p className="text-sm font-bold uppercase tracking-wide text-neutral-900">
                GIFT MESSAGE
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="gift-to"
                    className="block text-xs font-bold uppercase tracking-wide text-neutral-900"
                  >
                    TO <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="gift-to"
                    type="text"
                    maxLength={20}
                    placeholder="Recipient name"
                    value={giftFields.to}
                    onChange={(e) =>
                      setGiftFields((f) => ({ ...f, to: e.target.value }))
                    }
                    className="w-full border border-neutral-400 px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-black placeholder:text-neutral-500"
                  />
                  <div className="text-right text-sm text-neutral-500">
                    {giftFields.to.length}/20
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="gift-from"
                    className="block text-xs font-bold uppercase tracking-wide text-neutral-900"
                  >
                    FROM <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="gift-from"
                    type="text"
                    maxLength={20}
                    placeholder="Your name"
                    value={giftFields.from}
                    onChange={(e) =>
                      setGiftFields((f) => ({ ...f, from: e.target.value }))
                    }
                    className="w-full border border-neutral-400 px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-black placeholder:text-neutral-500"
                  />
                  <div className="text-right text-sm text-neutral-500">
                    {giftFields.from.length}/20
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="gift-message"
                  className="block text-xs font-bold uppercase tracking-wide text-neutral-900"
                >
                  MESSAGE <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="gift-message"
                  rows={4}
                  maxLength={100}
                  placeholder="Write a personal message..."
                  value={giftFields.message}
                  onChange={(e) =>
                    setGiftFields((f) => ({ ...f, message: e.target.value }))
                  }
                  className="w-full resize-none border border-neutral-400 px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-black placeholder:text-neutral-500"
                />
                <div className="text-right text-sm text-neutral-500">
                  {giftFields.message.length}/100
                </div>
              </div>

              {giftNoteText && (
                <div className="border-t border-neutral-200 pt-3 italic text-neutral-700">
                  {giftNoteText}
                </div>
              )}
            </div>
          )}
        </div>
      )}
      <GiftCardRecipientForm
        active={giftCard.active}
        settings={giftCard.settings}
        value={giftCard.recipient}
        onChange={giftCard.setRecipient}
      />
      <AddToCartButton
        disabled={
          !selectedVariant?.availableForSale ||
          !isGiftFieldsValid ||
          !giftCard.valid ||
          !wine.complete ||
          Boolean(selectedWoodCardId && !selectedWoodCardVariant)
        }
        lines={cartLines}
        data-test="add-to-cart"
        note={giftNote}
        variant="primary"
        className={cn("w-full", buttonClassName)}
      >
        {wine.complete ? atcButtonText : wine.gateLabel}
      </AddToCartButton>
      {showSecondaryButton && !hidesClubMessages(product.tags) && (
        <Link to={secondaryButtonLink} variant="secondary" className="w-full">
          {secondaryButtonText}
        </Link>
      )}
      {showShopPayButton &&
        selectedVariant?.availableForSale &&
        !giftCard.hideShopPay && (
          <ShopPayButton
            width="100%"
            variantIdsAndQuantities={[
              {
                id: selectedVariant?.id ?? "",
                quantity,
              },
              ...(selectedWoodCardVariant
                ? [
                    {
                      id: selectedWoodCardVariant.id,
                      quantity: 1,
                    },
                  ]
                : []),
              ...merchLines.map((line) => ({
                id: line.merchandiseId,
                quantity: line.quantity,
              })),
              ...wine.lines.map((line) => ({
                id: line.merchandiseId,
                quantity: line.quantity,
              })),
            ]}
            storeDomain={storeDomain}
          />
        )}
    </div>
  );
}

export const schema = createSchema({
  type: "mp--atc-buttons",
  title: "Buy buttons",
  limit: 1,
  enabledOn: {
    pages: ["PRODUCT"],
  },
  settings: [
    {
      group: "General",
      inputs: [
        {
          type: "text",
          label: "Add to cart text",
          name: "addToCartText",
          defaultValue: "Add to cart",
          placeholder: "Add to cart",
        },
        {
          type: "text",
          label: "Bundle add to cart text",
          name: "addBundleToCartText",
          defaultValue: "Add bundle to cart",
          placeholder: "Add bundle to cart",
          helpText:
            "Apply if the product is a bundled product. Learn more about <a href='https://shopify.dev/docs/apps/build/product-merchandising/bundles' target='_blank'>Shopify product bundles</a>.",
        },
        {
          type: "text",
          label: "Sold out text",
          name: "soldOutText",
          defaultValue: "Sold out",
          placeholder: "Sold out",
        },
        {
          type: "switch",
          label: "Show Shop Pay button",
          name: "showShopPayButton",
          defaultValue: true,
        },
      ],
    },
    {
      group: "Upsells",
      inputs: [
        {
          type: "text",
          label: "Merch heading",
          name: "merchHeading",
          defaultValue: "ADD A MERCH",
          placeholder: "ADD A MERCH",
          helpText:
            "Shown above the merch row. The row only appears when the product has a custom.merch_upsell metafield whose entry is Active.",
        },
        {
          type: "switch",
          label: "Merch arrows",
          name: "merchArrows",
          defaultValue: true,
          helpText:
            "On: arrows appear when there are more items than fit. Off: no arrows; shoppers can still swipe the row.",
        },
        {
          type: "range",
          label: "Merch box width",
          name: "merchBoxWidth",
          configs: { min: 0, max: 300, step: 5, unit: "px" },
          defaultValue: 0,
          helpText:
            "0 keeps the standard size (150px, 170px on larger screens).",
        },
        {
          type: "range",
          label: "Merch box spacing",
          name: "merchSpacing",
          configs: { min: 0, max: 40, step: 2, unit: "px" },
          defaultValue: 12,
        },
        {
          type: "text",
          label: "Wood card heading",
          name: "woodCardHeading",
          defaultValue: "IS THIS A GIFT? CONSIDER ADDING A WOOD CARD",
          placeholder: "IS THIS A GIFT? CONSIDER ADDING A WOOD CARD",
        },
        {
          type: "switch",
          label: "Wood card arrows",
          name: "woodCardArrows",
          defaultValue: true,
          helpText:
            "Turn off when all the wood cards fit in one row. Shoppers can still swipe the row.",
        },
        {
          type: "range",
          label: "Wood card box width",
          name: "woodCardBoxWidth",
          configs: { min: 0, max: 300, step: 5, unit: "px" },
          defaultValue: 0,
          helpText:
            "0 keeps the standard size, a share of the row that grows with the screen.",
        },
        {
          type: "range",
          label: "Wood card box spacing",
          name: "woodCardSpacing",
          configs: { min: 0, max: 40, step: 2, unit: "px" },
          defaultValue: 12,
        },
        {
          type: "text",
          label: "Wine picker heading",
          name: "winePickerHeading",
          defaultValue: "CHOOSE YOUR WINES",
          placeholder: "CHOOSE YOUR WINES",
          helpText:
            "Shown above the wine tabs. The picker only appears when the product has both an Add-on: Wine picker entry that is Active and a bottles-to-choose number.",
        },
        {
          type: "text",
          label: "Wine picker add button",
          name: "winePickerAddText",
          defaultValue: "Add",
          placeholder: "Add",
        },
      ],
    },
    {
      group: "Gift card recipient",
      inputs: [
        {
          type: "switch",
          label: "Show recipient form",
          name: "giftCardRecipientShow",
          defaultValue: true,
          helpText:
            "Only gift cards tagged gift-card-recipient show it. Off hides the whole form; the card is then emailed to the buyer.",
        },
        {
          type: "text",
          label: "Checkbox text",
          name: "giftCardRecipientLabel",
          defaultValue: "Send this gift card to someone else",
          placeholder: "Send this gift card to someone else",
          condition: (data: ProductATCButtonsProps) =>
            data.giftCardRecipientShow !== false,
        },
        {
          type: "text",
          label: "Text when unticked",
          name: "giftCardRecipientSelfNote",
          defaultValue: "The gift card will be emailed to you after purchase.",
          placeholder: "The gift card will be emailed to you after purchase.",
          condition: (data: ProductATCButtonsProps) =>
            data.giftCardRecipientShow !== false,
        },
        {
          type: "switch",
          label: "Let buyers pick a send date",
          name: "giftCardRecipientSchedule",
          defaultValue: true,
          helpText:
            "Off hides the Send on date; the card is sent right after purchase.",
          condition: (data: ProductATCButtonsProps) =>
            data.giftCardRecipientShow !== false,
        },
      ],
    },
    {
      group: "Secondary button",
      inputs: [
        {
          type: "switch",
          label: "Show secondary button",
          name: "showSecondaryButton",
          defaultValue: true,
        },
        {
          type: "text",
          label: "Button text",
          name: "secondaryButtonText",
          defaultValue: "Join our wine club and save",
          placeholder: "Join our wine club and save",
          condition: (data: ProductATCButtonsProps) => data.showSecondaryButton,
        },
        {
          type: "text",
          label: "Button link",
          name: "secondaryButtonLink",
          defaultValue: "/pages/wine-club",
          placeholder: "/pages/wine-club",
          condition: (data: ProductATCButtonsProps) => data.showSecondaryButton,
        },
      ],
    },
  ],
});
