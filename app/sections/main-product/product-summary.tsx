import { createSchema, type HydrogenComponentProps } from "@weaverse/hydrogen";
import { useState } from "react";
import { useLoaderData } from "react-router";
import type { loader as productRouteLoader } from "~/routes/products/product";
import { cn } from "~/utils/cn";

interface ProductSummaryProps extends HydrogenComponentProps {
  ref: React.Ref<HTMLDivElement>;
  /** Start closed behind a heading on screens 1024px wide and up. */
  collapseOnDesktop?: boolean;
  /** Start closed behind a heading on smaller screens. */
  collapseOnMobile?: boolean;
  /** The heading shown when the summary is collapsible. */
  collapsibleTitle?: string;
}

/*
 * Which classes apply on which screens. "lg" is where the product page
 * switches to its two-column desktop layout. On a screen where the summary
 * is not collapsible there is no heading and the text always shows, exactly
 * as before; where it is, the heading shows and the text follows it.
 */
function headingClass(desktop: boolean, mobile: boolean) {
  if (desktop && mobile) {
    return "flex";
  }
  return mobile ? "flex lg:hidden" : "hidden lg:flex";
}

function contentClass(desktop: boolean, mobile: boolean, open: boolean) {
  if (open) {
    return "block";
  }
  if (desktop && mobile) {
    return "hidden";
  }
  return mobile ? "hidden lg:block" : "block lg:hidden";
}

export default function ProductSummary(props: ProductSummaryProps) {
  const {
    ref,
    collapseOnDesktop,
    collapseOnMobile,
    collapsibleTitle,
    ...rest
  } = props;
  const { product } = useLoaderData<typeof productRouteLoader>();
  const [open, setOpen] = useState(false);

  if (!product?.descriptionHtml) {
    return null;
  }

  const desktop = collapseOnDesktop === true;
  const mobile = collapseOnMobile === true;
  const text = (
    <div dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
  );

  // Off on both screens: the summary as it has always been.
  if (!(desktop || mobile)) {
    return (
      <div
        ref={ref}
        {...rest}
        className="empty:hidden prose prose-base max-w-none text-black"
      >
        {text}
      </div>
    );
  }

  const contentId = `product-summary-${product.id?.split("/").pop() ?? "text"}`;

  // Colours come from the storefront's own theme settings: its text colour
  // for the heading and its line colour for the borders.
  return (
    <div ref={ref} {...rest}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "w-full items-center justify-between border-line border-y py-[15px] text-left font-heading font-medium text-base text-body uppercase tracking-widest",
          headingClass(desktop, mobile),
        )}
      >
        <span>{collapsibleTitle || "Description"}</span>
        <svg
          aria-hidden="true"
          className={cn("size-4 transition-transform", open && "rotate-180")}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      <div
        id={contentId}
        className={cn(
          "prose prose-base max-w-none text-black",
          contentClass(desktop, mobile, open),
          // Room under the heading, only on the screens that show it.
          desktop && mobile && "pt-4",
          !desktop && mobile && "pt-4 lg:pt-0",
          desktop && !mobile && "lg:pt-4",
        )}
      >
        {text}
      </div>
    </div>
  );
}

export const schema = createSchema({
  type: "mp--summary",
  title: "Summary",
  limit: 1,
  enabledOn: {
    pages: ["PRODUCT"],
  },
  settings: [
    {
      group: "Summary",
      inputs: [
        {
          type: "switch",
          name: "collapseOnDesktop",
          label: "Collapsed on desktop",
          defaultValue: false,
          helpText:
            "Off: the text shows in full, as before. On: it starts closed behind a heading the shopper can open. Desktop is 1024px wide and up.",
        },
        {
          type: "switch",
          name: "collapseOnMobile",
          label: "Collapsed on mobile",
          defaultValue: false,
          helpText: "The same, for phones and tablets below 1024px wide.",
        },
        {
          type: "text",
          name: "collapsibleTitle",
          label: "Heading",
          defaultValue: "Description",
          placeholder: "Description",
          helpText: "Shown only where the summary is collapsed.",
          condition: (data: ProductSummaryProps) =>
            data.collapseOnDesktop === true || data.collapseOnMobile === true,
        },
      ],
    },
  ],
});
