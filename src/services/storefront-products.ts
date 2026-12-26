import { cache } from "react";

import { env } from "@/config/env";

export interface StorefrontProduct {
  id: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  basePrice: string | number;
  finalPrice: string | number;
  availableStock: number;
  rating: number;
  reviewCount: number;
  productSize: string | null;
  adultcontent?: boolean;
  brand: { name: string } | null;
  productCategories?: {
    category: {
      id?: string;
      name?: string;
      slug?: string;
    };
  }[];
  images: {
    displayUrl: string;
    imageUrl: string | null;
    originalUrl: string;
  }[];
}

interface CatalogPage {
  data: StorefrontProduct[];
  meta: { hasPreviousPage: boolean; hasNextPage: boolean };
}

interface CategoryCatalog {
  category: { name: string; slug: string; image: string | null };
  products: Pick<
    StorefrontProduct,
    | "id"
    | "name"
    | "basePrice"
    | "finalPrice"
    | "images"
    | "adultcontent"
    | "rating"
    | "reviewCount"
  >[];
  meta: CatalogPage["meta"] & { total: number };
}

async function fetchProductData<T>(path: string): Promise<T | null> {
  const response = await fetch(`${env.apiBaseUrl.replace(/\/+$/, "")}${path}`, {
    cache: "no-store",
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Product API returned ${response.status}`);

  const { data } = (await response.json()) as { data: T };
  return data;
}

const productIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function isProductId(value: string) {
  return productIdPattern.test(value);
}

export const getProductById = cache((id: string) =>
  fetchProductData<StorefrontProduct>(`/products/${encodeURIComponent(id)}`),
);

export function getProductIdBySlug(slug: string) {
  return fetchProductData<{
    id: string;
    adultcontent: boolean;
    rating: number;
    reviewCount: number;
  }>(`/products/by-slug/${encodeURIComponent(slug)}`);
}

export async function getProductCatalog(page: number) {
  const catalog = await fetchProductData<CatalogPage>(
    `/products?page=${page}&limit=24`,
  );
  if (!catalog) throw new Error("Product catalog endpoint is unavailable");
  return catalog;
}

export async function getActiveProductPreview() {
  const statuses = await fetchProductData<{ id: string; slug: string }[]>(
    "/products/statuses/all",
  );
  if (!statuses) throw new Error("Product statuses endpoint is unavailable");
  const active = statuses.find(({ slug }) => slug === "active");
  if (!active) return [];

  const query = new URLSearchParams({ statusId: active.id, limit: "8" });
  const catalog = await fetchProductData<CatalogPage>(`/products?${query}`);
  if (!catalog) throw new Error("Product catalog endpoint is unavailable");
  return catalog.data;
}

export function getCategoryCatalog(slug: string, query: URLSearchParams) {
  return fetchProductData<CategoryCatalog>(
    `/products/categories/${encodeURIComponent(slug)}/products?${query}`,
  );
}

export interface SearchProductCategoryRef {
  id: string;
  name: string;
  slug: string;
}

export interface ProductSearchResultItem {
  id: string;
  name: string;
  thumbnail: string | null;
  price: number;
  basePrice: number;
  slug: string;
  adultcontent: boolean;
  category: SearchProductCategoryRef | null;
}

export interface CategorySuggestionItem {
  id: string;
  name: string;
  slug: string;
  count: number;
}

export interface ProductSearchResponse {
  products: ProductSearchResultItem[];
  categories: CategorySuggestionItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    queryTimeMs: number;
  };
}

export async function searchProducts(
  params: {
    q: string;
    page?: number | undefined;
    limit?: number | undefined;
    category?: string | undefined;
    sort?: "relevance" | "price_asc" | "price_desc" | "newest" | undefined;
    minPrice?: number | undefined;
    maxPrice?: number | undefined;
  },
  signal?: AbortSignal | undefined,
): Promise<ProductSearchResponse> {
  const query = new URLSearchParams({ q: params.q.trim() });
  if (params.page !== undefined) query.set("page", String(params.page));
  if (params.limit !== undefined) query.set("limit", String(params.limit));
  if (params.category) query.set("category", params.category);
  if (params.sort) query.set("sort", params.sort);
  if (params.minPrice !== undefined)
    query.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined)
    query.set("maxPrice", String(params.maxPrice));

  const fetchInit: RequestInit = {
    cache: "no-store",
    ...(signal ? { signal } : {}),
  };

  const response = await fetch(
    `${env.apiBaseUrl.replace(/\/+$/, "")}/products/search?${query.toString()}`,
    fetchInit,
  );

  if (!response.ok) {
    throw new Error(`Search API returned ${response.status}`);
  }

  const { data } = (await response.json()) as { data: ProductSearchResponse };
  return data;
}

export function getProductImages(product: Pick<StorefrontProduct, "images">) {
  return [
    ...new Set(
      product.images
        .map(
          ({ displayUrl, imageUrl, originalUrl }) =>
            displayUrl || imageUrl || originalUrl,
        )
        .filter(Boolean),
    ),
  ];
}
