import { mapSelectedProductOptionToObject } from "@shopify/hydrogen";
import type { LoaderFunctionArgs } from "react-router";
import { data } from "react-router";
import type {
  PredictiveArticleFragment,
  PredictiveCollectionFragment,
  PredictivePageFragment,
  PredictiveProductFragment,
  PredictiveQueryFragment,
  PredictiveSearchQuery,
} from "storefront-api.generated";
import { getB2BListingContext } from "~/.server/b2b";
import { NO_PREDICTIVE_SEARCH_RESULTS } from "~/hooks/use-predictive-search";
import type {
  NormalizedPredictiveSearch,
  NormalizedPredictiveSearchResults,
} from "~/types/predictive-search";
import { createDropInBlogClient } from "~/utils/dropinblog";
import { transformDropInBlogPost } from "~/utils/dropinblog-transform";
import { hidesFromSearch } from "~/utils/product-tags";

type PredictiveSearchResultItem =
  | PredictiveArticleFragment
  | PredictiveCollectionFragment
  | PredictivePageFragment
  | PredictiveProductFragment;

type PredictiveSearchTypes = "ARTICLE" | "PAGE" | "PRODUCT" | "QUERY";

const DEFAULT_SEARCH_TYPES: PredictiveSearchTypes[] = [
  // "ARTICLE",
  // 'COLLECTION',
  // 'PAGE',
  "PRODUCT",
  "QUERY",
];

/**
 * Fetches the search results from the predictive search API
 * requested by the SearchForm component
 */
export async function action({ request, params, context }: LoaderFunctionArgs) {
  if (request.method !== "POST") {
    throw new Error("Invalid request method");
  }

  const search = await fetchPredictiveSearchResults({
    params,
    request,
    context,
  });

  return data(search);
}

async function fetchPredictiveSearchResults({
  params,
  request,
  context,
}: Pick<LoaderFunctionArgs, "params" | "context" | "request">) {
  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);
  let body: FormData | null = null;
  try {
    body = await request.formData();
  } catch (error) {
    /* */
  }
  const searchTerm = String(body?.get("q") || searchParams.get("q") || "");
  const limit = Number(body?.get("limit") || searchParams.get("limit") || 10);
  const rawTypes = String(
    body?.get("type") || searchParams.get("type") || "ANY",
  );

  const searchTypes =
    rawTypes === "ANY"
      ? DEFAULT_SEARCH_TYPES
      : rawTypes
        .split(",")
        .map((t) => t.toUpperCase() as PredictiveSearchTypes)
        .filter((t) => DEFAULT_SEARCH_TYPES.includes(t));

  const b2b = await getB2BListingContext(context);
  if (!searchTerm || b2b.hidden) {
    return {
      searchResults: { results: null, totalResults: 0 },
      searchTerm,
      searchTypes,
    };
  }

  // Initialize DropInBlog client
  const dropinblog = createDropInBlogClient(context.env);

  const [searchData, blogData] = await Promise.all([
    context.storefront.query(PREDICTIVE_SEARCH_QUERY, {
      variables: {
        limit,
        limitScope: "EACH",
        searchTerm,
        types: searchTypes,
        buyer: b2b.buyer,
      },
    }),
    dropinblog
      .searchPosts(searchTerm, { limit: 3 })
      .catch(() => ({ data: { posts: [] } })),
  ]);

  if (!searchData) {
    throw new Error("No data returned from Shopify API");
  }

  // Get blog posts from DropInBlog
  const { language, country } = context.storefront.i18n;
  const blogPosts = blogData?.data?.posts || [];

  const blogProvider = context.env.BLOG_PROVIDER || "dropinblog";

  const searchResults = normalizePredictiveSearchResults(
    searchData.predictiveSearch,
    params.locale,
    blogPosts,
    { language, country },
    blogProvider,
  );

  return { searchResults, searchTerm, searchTypes };
}

/**
 * Normalize results and apply tracking query parameters to each result url
 */
function normalizePredictiveSearchResults(
  predictiveSearch: PredictiveSearchQuery["predictiveSearch"],
  locale: LoaderFunctionArgs["params"]["locale"],
  blogPosts: any[] = [],
  localeInfo: { language: string; country: string } = {
    language: "EN",
    country: "US",
  },
  blogProvider: "shopify" | "dropinblog" = "dropinblog",
): NormalizedPredictiveSearch {
  let totalResults = 0;
  if (!predictiveSearch) {
    return {
      results: NO_PREDICTIVE_SEARCH_RESULTS,
      totalResults,
    };
  }

  function applyTrackingParams(
    resource: PredictiveSearchResultItem | PredictiveQueryFragment,
    params?: string,
  ) {
    if (params) {
      return resource.trackingParameters
        ? `?${params}&${resource.trackingParameters}`
        : `?${params}`;
    }
    return resource.trackingParameters ? `?${resource.trackingParameters}` : "";
  }

  const localePrefix = locale ? `/${locale}` : "";
  const results: NormalizedPredictiveSearchResults = [];

  if (predictiveSearch.queries.length) {
    results.push({
      type: "queries",
      // @ts-expect-error
      items: predictiveSearch.queries.map((query: PredictiveQueryFragment) => {
        // let trackingParams = applyTrackingParams(
        //   query,
        //   `q=${encodeURIComponent(query.text)}`,
        // );

        totalResults += 1;
        return {
          __typename: query.__typename,
          handle: "",
          id: query.text,
          image: undefined,
          title: query.text,
          styledTitle: query.styledText,
          // url: `${localePrefix}/search${trackingParams}`,
        };
      }),
    });
  }

  const visibleProducts = predictiveSearch.products.filter(
    (product) => !hidesFromSearch(product.tags),
  );

  if (visibleProducts.length) {
    results.push({
      type: "products",
      items: visibleProducts.map(
        (product: PredictiveProductFragment) => {
          const selectedVariant = product.selectedOrFirstAvailableVariant;
          const optionsObject = mapSelectedProductOptionToObject(
            selectedVariant?.selectedOptions || [],
          );
          const firstVariantParams = new URLSearchParams(optionsObject);

          totalResults += 1;
          const trackingParams = applyTrackingParams(product);
          return {
            __typename: product.__typename,
            handle: product.handle,
            id: product.id,
            image: product.featuredImage,
            title: product.title,
            vendor: product.vendor,
            url: `${localePrefix}/products/${product.handle}${trackingParams}&${firstVariantParams.toString()}`,
            price: selectedVariant?.price,
            compareAtPrice: selectedVariant?.compareAtPrice,
          };
        },
      ),
    });
  }

  if (predictiveSearch.collections.length) {
    results.push({
      type: "collections",
      // @ts-expect-error
      items: predictiveSearch.collections.map(
        (collection: PredictiveCollectionFragment) => {
          totalResults += 1;
          const trackingParams = applyTrackingParams(collection);
          return {
            __typename: collection.__typename,
            handle: collection.handle,
            id: collection.id,
            image: collection.image,
            title: collection.title,
            url: `${localePrefix}/collections/${collection.handle}${trackingParams}`,
          };
        },
      ),
    });
  }

  if (predictiveSearch.pages.length) {
    results.push({
      type: "pages",
      // @ts-expect-error
      items: predictiveSearch.pages.map((page: PredictivePageFragment) => {
        totalResults += 1;
        const trackingParams = applyTrackingParams(page);
        return {
          __typename: page.__typename,
          handle: page.handle,
          id: page.id,
          image: undefined,
          title: page.title,
          url: `${localePrefix}/pages/${page.handle}${trackingParams}`,
        };
      }),
    });
  }

  if (predictiveSearch.articles.length && blogProvider === "shopify") {
    results.push({
      type: "articles",
      // @ts-expect-error
      items: predictiveSearch.articles.map(
        (article: PredictiveArticleFragment) => {
          totalResults += 1;
          const trackingParams = applyTrackingParams(article);
          return {
            __typename: article.__typename,
            handle: article.handle,
            id: article.id,
            image: article.image,
            title: article.title,
            url: `${localePrefix}/blogs/${article.blog.handle}/${article.handle}${trackingParams}`,
          };
        },
      ),
    });
  }

  // Add DropInBlog posts
  if (blogPosts.length > 0 && blogProvider === "dropinblog") {
    const dropinblogArticles = blogPosts.map((post) => {
      totalResults += 1;
      const transformed = transformDropInBlogPost(post, localeInfo);
      return {
        __typename: "Article" as const,
        handle: transformed.handle,
        id: transformed.id,
        image: transformed.image,
        title: transformed.title,
        url: `${localePrefix}/blogs/${transformed.handle}`,
      };
    });

    const articlesSection = results.find((r) => r.type === "articles");
    if (articlesSection) {
      // @ts-expect-error
      articlesSection.items.push(...dropinblogArticles);
    } else {
      results.push({
        type: "articles",
        // @ts-expect-error
        items: dropinblogArticles,
      });
    }
  }

  return { results, totalResults };
}

const PREDICTIVE_SEARCH_QUERY = `#graphql
  fragment PredictiveArticle on Article {
    __typename
    id
    title
    handle
    blog {
      handle
    }
    image {
      url
      altText
      width
      height
    }
    trackingParameters
  }
  fragment PredictiveCollection on Collection {
    __typename
    id
    title
    handle
    image {
      url
      altText
      width
      height
    }
    trackingParameters
  }
  fragment PredictivePage on Page {
    __typename
    id
    title
    handle
    trackingParameters
  }
  fragment PredictiveProduct on Product {
    __typename
    id
    title
    handle
    trackingParameters
    vendor
    tags
    featuredImage {
      url
      altText
      width
      height
    }
    selectedOrFirstAvailableVariant(
      selectedOptions: []
      ignoreUnknownOptions: true
      caseInsensitiveMatch: true
    ) {
      id
      price {
        amount
        currencyCode
      }
      compareAtPrice {
        amount
        currencyCode
      }
      selectedOptions {
        name
        value
      }
    }
  }
  fragment PredictiveQuery on SearchQuerySuggestion {
    __typename
    text
    styledText
    trackingParameters
  }
  query predictiveSearch(
    $country: CountryCode
    $language: LanguageCode
    $limit: Int!
    $limitScope: PredictiveSearchLimitScope!
    $searchTerm: String!
    $types: [PredictiveSearchType!]
    $buyer: BuyerInput
  ) @inContext(country: $country, language: $language, buyer: $buyer) {
    predictiveSearch(
      limit: $limit,
      limitScope: $limitScope,
      query: $searchTerm,
      types: $types,
    ) {
      articles {
        ...PredictiveArticle
      }
      collections {
        ...PredictiveCollection
      }
      pages {
        ...PredictivePage
      }
      products {
        ...PredictiveProduct
      }
      queries {
        ...PredictiveQuery
      }
    }
  }
` as const;
