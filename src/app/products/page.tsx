import Image from "next/image";
import Link from "next/link";

import Footer from "@/components/landing/Footer/Footer";
import LoginOfferBar from "@/components/landing/LoginOfferBar/LoginOfferBar";
import Navbar from "@/components/landing/Navbar/Navbar";
import {
  type CategorySuggestionItem,
  getProductCatalog,
  getProductImages,
  searchProducts,
} from "@/services/storefront-products";

interface ProductsPageProps {
  searchParams: Promise<{ page?: string; q?: string; category?: string }>;
}

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

type ListingItem = {
  id: string;
  name: string;
  price: number;
  image: string | null;
  adultcontent?: boolean | undefined;
  categoryName?: string | null | undefined;
};

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;
  const requestedPage = Number(params.page);
  const page =
    Number.isSafeInteger(requestedPage) &&
    requestedPage > 0 &&
    requestedPage <= 100_000
      ? requestedPage
      : 1;
  const rawQuery = typeof params.q === "string" ? params.q.trim() : "";
  const categoryFilter =
    typeof params.category === "string" ? params.category.trim() : undefined;

  let items: ListingItem[] = [];
  let categorySuggestions: CategorySuggestionItem[] = [];
  let meta = { hasPreviousPage: false, hasNextPage: false, total: 0 };
  let searchError: string | null = null;
  const isSearchMode = rawQuery.length > 0;

  if (isSearchMode) {
    if (rawQuery.length < 2) {
      searchError = "Please enter at least 2 characters to search.";
    } else {
      try {
        const result = await searchProducts({
          q: rawQuery,
          page,
          limit: 24,
          category: categoryFilter,
        });
        items = result.products.map((p) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          image: p.thumbnail,
          adultcontent: p.adultcontent,
          categoryName: p.category?.name ?? null,
        }));
        categorySuggestions = result.categories;
        meta = {
          hasPreviousPage: result.meta.hasPreviousPage,
          hasNextPage: result.meta.hasNextPage,
          total: result.meta.total,
        };
      } catch {
        searchError =
          "Search is temporarily unavailable. Please try again shortly.";
      }
    }
  } else {
    const catalog = await getProductCatalog(page);
    items = catalog.data.map((product) => {
      const [image] = getProductImages(product);
      return {
        id: product.id,
        name: product.name,
        price: Number(product.finalPrice),
        image: image ?? null,
        adultcontent: product.adultcontent,
      };
    });
    meta = {
      hasPreviousPage: catalog.meta.hasPreviousPage,
      hasNextPage: catalog.meta.hasNextPage,
      total: items.length,
    };
  }

  function buildPageHref(nextPage: number) {
    const query = new URLSearchParams({ page: String(nextPage) });
    if (rawQuery) query.set("q", rawQuery);
    if (categoryFilter) query.set("category", categoryFilter);
    return `/products?${query.toString()}`;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#10051b] text-white">
      <LoginOfferBar />
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-8">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-3xl font-bold">
            {isSearchMode ? `Search results for "${rawQuery}"` : "Products"}
          </h1>
          {isSearchMode && !searchError && (
            <span className="text-sm text-gray-300">
              {meta.total} {meta.total === 1 ? "result" : "results"}
            </span>
          )}
        </div>

        {categorySuggestions.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Categories:
            </span>
            {categorySuggestions.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${encodeURIComponent(category.slug)}`}
                className="rounded-full border border-white/20 bg-[#160b2a] px-3 py-1 text-xs font-medium text-white hover:border-white/60"
              >
                {category.name} ({category.count})
              </Link>
            ))}
          </div>
        )}

        {searchError && (
          <p className="mb-6 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {searchError}
          </p>
        )}

        {!searchError && items.length === 0 && <p>No products found.</p>}

        <ul className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((product) => (
            <li key={product.id}>
              <Link
                href={`/products/${encodeURIComponent(product.id)}`}
                className="block h-full rounded-xl border border-white/20 bg-[#160b2a] p-3 hover:border-white/60"
              >
                <div className="relative mb-3 aspect-square overflow-hidden rounded-lg bg-white/5">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt=""
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className={`object-contain ${product.adultcontent === true ? "blur-[6px]" : ""}`}
                    />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-sm text-gray-300">
                      No image available
                    </span>
                  )}
                </div>
                <h2 className="font-semibold break-words">{product.name}</h2>
                {product.categoryName && (
                  <p className="text-xs text-gray-400">
                    {product.categoryName}
                  </p>
                )}
                <p>{priceFormatter.format(product.price)}</p>
              </Link>
            </li>
          ))}
        </ul>

        {(meta.hasPreviousPage || meta.hasNextPage) && (
          <nav aria-label="Product pages" className="mt-8 flex gap-6">
            {meta.hasPreviousPage && (
              <Link href={buildPageHref(page - 1)}>Previous page</Link>
            )}
            {meta.hasNextPage && (
              <Link href={buildPageHref(page + 1)}>Next page</Link>
            )}
          </nav>
        )}
      </main>
      <Footer />
    </div>
  );
}
