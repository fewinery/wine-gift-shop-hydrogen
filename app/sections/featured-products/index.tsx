import type { Storefront } from "@shopify/hydrogen";
import {
  type ComponentLoaderArgs,
  createSchema,
  type WeaverseCollection,
  type WeaverseProduct,
} from "@weaverse/hydrogen";
import type {
  CollectionProductsQuery,
  ProductsByIdsQuery,
} from "storefront-api.generated";
import { backgroundInputs } from "~/components/background-image";
import type { SectionProps } from "~/components/section";
import { layoutInputs, Section } from "~/components/section";
import { PRODUCT_CARD_FRAGMENT } from "~/graphql/fragments";
import type { I18nLocale } from "~/types/others";
import { getB2BListingContext } from "~/utils/b2b";
import { getFeaturedProducts } from "~/utils/featured-products";

interface FeaturedProductsSectionData {
  selectionMethod: "auto" | "collection" | "manual";
  collection?: WeaverseCollection;
  products?: WeaverseProduct[];
  productsCount?: number;
}

interface FeaturedProductsProps
  extends SectionProps<FeaturedProductsLoaderData>,
    FeaturedProductsSectionData {
  ref: React.Ref<HTMLElement>;
}

export default function FeaturedProducts(props: FeaturedProductsProps) {
  const {
    ref,
    loaderData,
    selectionMethod,
    collection,
    products,
    productsCount,
    children,
    ...rest
  } = props;
  return (
    <Section ref={ref} {...rest} overflow="unset">
      {children}
    </Section>
  );
}

const COLLECTION_PRODUCTS_QUERY = `#graphql
  query collectionProducts($country: CountryCode, $language: LanguageCode, $handle: String!, $first: Int = 8, $buyer: BuyerInput)
  @inContext(country: $country, language: $language, buyer: $buyer) {
    collection(handle: $handle) {
      products(first: $first) {
        nodes {
          ...ProductCard
        }
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

const PRODUCTS_BY_IDS_QUERY = `#graphql
  query productsByIds($country: CountryCode, $language: LanguageCode, $ids: [ID!]!, $buyer: BuyerInput)
  @inContext(country: $country, language: $language, buyer: $buyer) {
    nodes(ids: $ids) {
      ... on Product {
        ...ProductCard
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

export type FeaturedProductsLoaderData = Awaited<ReturnType<typeof loader>>;

export const loader = async ({
  data,
  weaverse,
}: ComponentLoaderArgs<FeaturedProductsSectionData>) => {
  const { language, country } = weaverse.storefront.i18n;
  const {
    selectionMethod = "auto",
    collection,
    products,
    productsCount = 8,
  } = data;

  // B2B storefronts show no products until a buyer is logged in.
  const b2b = await getB2BListingContext(weaverse);
  if (b2b.hidden) {
    return { products: { nodes: [] } };
  }

  if (selectionMethod === "collection" && collection?.handle) {
    const result = await weaverse.storefront.query<CollectionProductsQuery>(
      COLLECTION_PRODUCTS_QUERY,
      {
        variables: {
          country,
          language,
          handle: collection.handle,
          first: productsCount,
          buyer: b2b.buyer,
        },
      },
    );
    return {
      products: {
        nodes: result.collection?.products.nodes || [],
      },
    };
  }

  if (selectionMethod === "manual" && products?.length) {
    const ids = products.map(
      (product) => `gid://shopify/Product/${product.id}`,
    );
    const { nodes } = await weaverse.storefront.query<ProductsByIdsQuery>(
      PRODUCTS_BY_IDS_QUERY,
      {
        variables: {
          country,
          language,
          ids,
          buyer: b2b.buyer,
        },
      },
    );
    return {
      products: {
        nodes: nodes.filter(Boolean),
      },
    };
  }

  // Default: auto selection (best selling products)
  const { featuredProducts } = await getFeaturedProducts(
    weaverse.storefront as Storefront<I18nLocale>,
    b2b.buyer,
    productsCount,
  );
  return { products: featuredProducts };
};

export const schema = createSchema({
  type: "featured-products",
  title: "Featured products",
  childTypes: [
    "featured-products--header",
    "featured-products-items",
    "heading",
    "subheading",
    "paragraph",
  ],
  settings: [
    {
      group: "Product selection",
      inputs: [
        {
          type: "select",
          name: "selectionMethod",
          label: "Source",
          configs: {
            options: [
              { value: "auto", label: "Auto (best selling)" },
              { value: "collection", label: "From a collection" },
              { value: "manual", label: "Manual selection" },
            ],
          },
          defaultValue: "auto",
        },
        {
          type: "collection",
          name: "collection",
          label: "Select collection",
          condition: (data: FeaturedProductsSectionData) =>
            data.selectionMethod === "collection",
        },
        {
          type: "product-list",
          name: "products",
          label: "Select products",
          condition: (data: FeaturedProductsSectionData) =>
            data.selectionMethod === "manual",
        },
        {
          type: "range",
          name: "productsCount",
          label: "Number of products",
          configs: {
            min: 1,
            max: 24,
            step: 1,
          },
          defaultValue: 8,
          condition: (data: FeaturedProductsSectionData) =>
            data.selectionMethod !== "manual",
        },
      ],
    },
    {
      group: "Layout",
      inputs: layoutInputs.filter((i) => i.name !== "borderRadius"),
    },
    {
      group: "Background",
      inputs: backgroundInputs,
    },
  ],
  presets: {
    gap: 32,
    selectionMethod: "auto",
    productsCount: 8,
    children: [
      {
        type: "featured-products--header",
        children: [
          {
            type: "heading",
            content: "Featured products",
            as: "h2",
          },
        ],
      },
      { type: "featured-products-items" },
    ],
  },
});
