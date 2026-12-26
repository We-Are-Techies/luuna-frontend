import { apiClient } from "@/services/api-client";
import {
  getCategoryCatalog,
  getProductImages,
} from "@/services/storefront-products";

import { type ArrivalProduct, ProductCarousel } from "./NewArrivals";

type LandingProduct = {
  id: string;
  name: string;
  shortDescription: string | null;
  basePrice: number;
  finalPrice: number;
  imageUrl: string | null;
  adultcontent?: boolean;
  rating: number;
  reviewCount: number;
};

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function toProductCard(product: LandingProduct): ArrivalProduct {
  const hasDiscount = product.basePrice > product.finalPrice;
  return {
    id: product.id,
    href: `/products/${encodeURIComponent(product.id)}`,
    name: product.name,
    description: product.shortDescription ?? "",
    price: rupees.format(product.finalPrice),
    oldPrice: hasDiscount ? rupees.format(product.basePrice) : undefined,
    discount: hasDiscount
      ? Math.round((1 - product.finalPrice / product.basePrice) * 100)
      : 0,
    image: product.imageUrl ?? undefined,
    rating: product.rating,
    reviewCount: product.reviewCount,
    ...(product.adultcontent === undefined
      ? {}
      : { adultcontent: product.adultcontent }),
  };
}

const sections = {
  "new-arrivals": {
    title: "NEW ARRIVALS",
    empty: "No new arrivals yet.",
    unavailable: "New arrivals are temporarily unavailable.",
  },
  accessories: {
    title: "ACCESSORIES",
    empty: "No accessories available yet.",
    unavailable: "Accessories are temporarily unavailable.",
  },
  related: {
    title: "RELATED ITEMS",
    empty: "No related products yet.",
    unavailable: "Related products are temporarily unavailable.",
  },
};

export default async function LandingProductCarousel({
  section,
  productId,
  categorySlug,
}: {
  section: keyof typeof sections;
  productId?: string;
  categorySlug?: string;
}) {
  const { title, empty, unavailable } = sections[section];
  let products: ArrivalProduct[] = [];
  let emptyMessage = empty;

  try {
    if (section === "related") {
      if (categorySlug) {
        const catalog = await getCategoryCatalog(
          categorySlug,
          new URLSearchParams({ page: "1" }),
        );
        products = (catalog?.products ?? [])
          .filter((product) => product.id !== productId)
          .map((product) =>
            toProductCard({
              id: product.id,
              name: product.name,
              shortDescription: null,
              basePrice: Number(product.basePrice),
              finalPrice: Number(product.finalPrice),
              imageUrl: getProductImages(product)[0] ?? null,
              rating: product.rating,
              reviewCount: product.reviewCount,
              ...(product.adultcontent === undefined
                ? {}
                : { adultcontent: product.adultcontent }),
            }),
          );
      }
    } else {
      const { data } = await apiClient<{ data: LandingProduct[] }>(
        `/products/${section}`,
        {
          cache: "no-store",
          signal: AbortSignal.timeout(5000),
        },
      );
      products = data.map(toProductCard);
    }
  } catch (error) {
    console.error(`Failed to load ${section}`, error);
    emptyMessage = unavailable;
  }

  if (
    (section === "accessories" || section === "related") &&
    products.length === 0
  ) {
    return null;
  }

  return (
    <ProductCarousel
      id={section}
      title={title}
      products={products}
      emptyMessage={emptyMessage}
    />
  );
}
