import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowDownUp,
  Check,
  ChevronDown,
  Shapes,
  SlidersHorizontal,
  Tag,
} from "lucide-react";

import Footer from "@/components/landing/Footer/Footer";
import LoginOfferBar from "@/components/landing/LoginOfferBar/LoginOfferBar";
import Navbar from "@/components/landing/Navbar/Navbar";
import {
  getCategoryCatalog,
  getProductImages,
} from "@/services/storefront-products";

import styles from "./CategoryPage.module.css";

const categories = {
  anime: "Anime",
  dc: "DC",
  marvel: "Marvel",
  kpop: "K-Pop",
  nostalgia: "Nostalgia",
  wheels: "Wheels",
};

const fallbackCategorySlugs = new Set([
  "marvel",
  "dc",
  "nostalgia",
  "kpop",
  "wheels",
  "anime",
]);

const aliases: Record<string, string> = {
  kpop: "k-pop",
  "k-pop": "kpop",
  nostalgia: "nostalgic",
  nostalgic: "nostalgia",
};

const sorts = {
  latest: ["createdAt", "desc"],
  oldest: ["createdAt", "asc"],
  "price-low": ["finalPrice", "asc"],
  "price-high": ["finalPrice", "desc"],
} as const;

const price = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  useGrouping: false,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const sortLabels = {
  latest: "Newest",
  oldest: "Oldest",
  "price-low": "Price: low to high",
  "price-high": "Price: high to low",
} satisfies Record<keyof typeof sorts, string>;

type FallbackShowcaseItem = {
  image: string;
  name: string;
  basePrice: number;
  finalPrice: number;
  discountPercent: number;
  order: number;
};

const fallbackMarvelRow = [
  {
    image: "/images/pairs-Image/pair1.png",
    name: "God of War bundle",
    basePrice: 3500,
    finalPrice: 2500,
    discountPercent: 20,
  },
  {
    image: "/images/pairs-Image/pair2.png",
    name: "God of War bundle",
    basePrice: 3500,
    finalPrice: 2500,
    discountPercent: 20,
  },
  {
    image: "/images/pairs-Image/pair3.png",
    name: "God of War bundle",
    basePrice: 3500,
    finalPrice: 2500,
    discountPercent: 20,
  },
  {
    image: "/images/pairs-Image/pair4.png",
    name: "God of War bundle",
    basePrice: 3500,
    finalPrice: 2500,
    discountPercent: 20,
  },
];

// Temporary frontend-only fallback showcase data used strictly when the MARVEL
// category API fails or returns no usable products. Isolated from real API
// payloads, never sent to the backend, and renders non-navigating cards.
const temporaryMarvelFallbackItems: FallbackShowcaseItem[] = Array.from(
  { length: 4 },
  (_, rowIndex) =>
    fallbackMarvelRow.map((item, colIndex) => ({
      ...item,
      order: rowIndex * fallbackMarvelRow.length + colIndex,
    })),
).flat();

function getFallbackMarvelItems(
  minPrice: string,
  maxPrice: string,
  sort: keyof typeof sorts,
): FallbackShowcaseItem[] {
  const minVal = minPrice ? Number(minPrice) : null;
  const maxVal = maxPrice ? Number(maxPrice) : null;

  const filtered = temporaryMarvelFallbackItems.filter((item) => {
    if (minVal !== null && item.finalPrice < minVal) return false;
    if (maxVal !== null && item.finalPrice > maxVal) return false;
    return true;
  });

  if (sort === "oldest") {
    return [...filtered].sort((a, b) => b.order - a.order);
  }
  if (sort === "price-low") {
    return [...filtered].sort((a, b) => a.finalPrice - b.finalPrice);
  }
  if (sort === "price-high") {
    return [...filtered].sort((a, b) => b.finalPrice - a.finalPrice);
  }
  return filtered;
}

function validPrice(value: string | string[] | undefined) {
  return typeof value === "string" && /^\d{1,10}(?:\.\d{1,2})?$/.test(value)
    ? value
    : "";
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ slug }, search] = await Promise.all([params, searchParams]);
  const sort =
    typeof search.sort === "string" && Object.hasOwn(sorts, search.sort)
      ? (search.sort as keyof typeof sorts)
      : "latest";
  const requestedPage = Number(search.page);
  const page =
    Number.isSafeInteger(requestedPage) &&
    requestedPage >= 1 &&
    requestedPage <= 100_000
      ? requestedPage
      : 1;
  const minPrice = validPrice(search.minPrice);
  const maxPrice = validPrice(search.maxPrice);
  const [sortBy, sortOrder] = sorts[sort];
  const query = new URLSearchParams({ page: String(page) });
  if (sortBy) query.set("sortBy", sortBy);
  if (sortOrder) query.set("sortOrder", sortOrder);
  if (minPrice) query.set("minPrice", minPrice);
  if (maxPrice) query.set("maxPrice", maxPrice);

  const catalog = await (async () => {
    try {
      return (
        (await getCategoryCatalog(slug, query)) ??
        (Object.hasOwn(aliases, slug)
          ? await getCategoryCatalog(aliases[slug]!, query)
          : null)
      );
    } catch {
      return null;
    }
  })();

  const canonicalSlug = Object.hasOwn(categories, slug)
    ? slug
    : Object.hasOwn(aliases, slug) && Object.hasOwn(categories, aliases[slug]!)
      ? aliases[slug]!
      : undefined;
  const landingCategory = canonicalSlug
    ? categories[canonicalSlug as keyof typeof categories]
    : undefined;
  const name = catalog?.category.name ?? landingCategory;
  if (!name) notFound();
  const path = `/categories/${encodeURIComponent(slug)}`;
  const image = catalog?.category.image;
  const apiProducts = catalog?.products ?? [];
  const meta = catalog?.meta;
  const isMarvel =
    slug.toLowerCase() === "marvel" || name.trim().toLowerCase() === "marvel";
  const isDc =
    slug.toLowerCase() === "dc" || name.trim().toLowerCase() === "dc";
  const normalizedCategoryKey = (
    canonicalSlug ??
    aliases[slug.toLowerCase()] ??
    slug
  ).toLowerCase();
  const supportsFallbackShowcase =
    fallbackCategorySlugs.has(normalizedCategoryKey) ||
    fallbackCategorySlugs.has(
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z]/g, ""),
    );

  const hasApiProducts = apiProducts.length > 0;
  const shouldUseMarvelFallback =
    supportsFallbackShowcase &&
    !hasApiProducts &&
    (!catalog || (!minPrice && !maxPrice));

  const fallbackProducts = shouldUseMarvelFallback
    ? getFallbackMarvelItems(minPrice, maxPrice, sort)
    : [];
  const totalCount = shouldUseMarvelFallback
    ? fallbackProducts.length
    : (meta?.total ?? 0);

  function pageHref(nextPage: number, nextSort = sort) {
    const params = new URLSearchParams({ sort: nextSort });
    if (nextPage > 1) params.set("page", String(nextPage));
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    return `${path}?${params}`;
  }

  return (
    <div className={`${styles.page} ${isDc ? styles.dcPage : ""}`}>
      <LoginOfferBar />
      <Navbar />

      <header className={styles.banner}>
        <div className={styles.bannerInner}>
          <h1 className={styles.categoryHeading}>
            {isMarvel ? (
              <>
                M<span className={styles.marvelAccentA}>A</span>RVEL
              </>
            ) : (
              name
            )}
          </h1>
          <div className={styles.marvelBannerArtwork}>
            {isMarvel ? (
              <div className={styles.marvelLogoFrame}>
                <Image
                  src="/images/categories/marvel-logo.png"
                  alt="Marvel logo"
                  width={580}
                  height={734}
                  unoptimized
                  className={styles.marvelLogoImage}
                />
              </div>
            ) : (
              image && (
                <div className={styles.bannerArtwork}>
                  <Image
                    src={image}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 639px) 120px, 210px"
                    className={styles.bannerArtworkImage}
                  />
                </div>
              )
            )}
            {isDc ? (
              <svg
                className={styles.marvelMaskImage}
                viewBox="0 0 160 140"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="DC Batman graphic"
                role="img"
              >
                <path
                  d="M80 32 C88 32 94 33 97 35 L102 6 L107 42 C110 52 111 65 108 78 L134 88 C148 94 154 103 150 110 C138 105 127 112 121 120 C111 112 102 117 96 122 L80 122 L64 122 C58 117 49 112 39 120 C33 112 22 105 10 110 C6 103 12 94 26 88 L52 78 C49 65 50 52 53 42 L58 6 L63 35 C66 33 72 32 80 32 Z"
                  fill="#0A0A0E"
                />
                <polygon points="68,60 76,64 75,67 66,64" fill="#FFFFFF" />
                <polygon points="92,60 84,64 85,67 94,64" fill="#FFFFFF" />
                <path
                  d="M80 56 L80 72 M76 58 L80 61 L84 58"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M73 78 L87 78 L85 93 L80 97 L75 93 Z" fill="#FFFFFF" />
                <path
                  d="M76 86 L84 86 M78 91 L82 91"
                  stroke="#0A0A0E"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <Image
                src="/images/categories/marvel-mask.png"
                alt={isMarvel ? "Marvel Deadpool mask" : `${name} mask`}
                width={144}
                height={191}
                unoptimized
                className={styles.marvelMaskImage}
              />
            )}
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.catalogContainer}>
          <div className={styles.toolbar}>
            <details name="category-toolbar" className={styles.toolbarGroup}>
              <summary className={`${styles.toolbarPill} ${styles.filterPill}`}>
                <SlidersHorizontal size={isDc ? 14 : 16} aria-hidden="true" />
                <span>Filter</span>
                {(minPrice || maxPrice) && (
                  <span className={styles.activeBadge}>
                    <span className="sr-only">Active price limits: </span>
                    {Number(Boolean(minPrice)) + Number(Boolean(maxPrice))}
                  </span>
                )}
                <ChevronDown
                  size={isDc ? 14 : 15}
                  aria-hidden="true"
                  className={styles.pillChevron}
                />
              </summary>
              <form
                action={path}
                className={`${styles.dropdown} ${styles.filterDropdown}`}
              >
                <input type="hidden" name="sort" value={sort} />
                <fieldset>
                  <legend className={styles.filterLegend}>Price range</legend>
                  <div className={styles.priceInputsGrid}>
                    <label className={styles.priceLabel}>
                      Min price (₹)
                      <input
                        className={styles.priceInput}
                        name="minPrice"
                        type="number"
                        min="0"
                        step="0.01"
                        defaultValue={minPrice}
                      />
                    </label>
                    <label className={styles.priceLabel}>
                      Max price (₹)
                      <input
                        className={styles.priceInput}
                        name="maxPrice"
                        type="number"
                        min="0"
                        step="0.01"
                        defaultValue={maxPrice}
                      />
                    </label>
                  </div>
                </fieldset>
                <div className={styles.filterActions}>
                  <Link
                    href={`${path}?sort=${sort}`}
                    className={styles.clearFiltersLink}
                  >
                    Clear filters
                  </Link>
                  <button type="submit" className={styles.applyFiltersButton}>
                    Apply filters
                  </button>
                </div>
              </form>
            </details>

            <details name="category-toolbar" className={styles.toolbarGroup}>
              <summary
                className={`${styles.toolbarPill} ${styles.categoryPill}`}
              >
                {isDc ? (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect
                      x="1.5"
                      y="1.5"
                      width="5"
                      height="5"
                      rx="1"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx="12"
                      cy="4"
                      r="2.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="1.5"
                      y="9.5"
                      width="5"
                      height="5"
                      rx="1"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="9.5"
                      y="9.5"
                      width="5"
                      height="5"
                      rx="1"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                  </svg>
                ) : (
                  <Shapes size={16} aria-hidden="true" />
                )}
                <span>Category</span>
                <ChevronDown
                  size={isDc ? 14 : 15}
                  aria-hidden="true"
                  className={styles.pillChevron}
                />
              </summary>
              <ul className={`${styles.dropdown} ${styles.categoryDropdown}`}>
                {Object.entries(categories).map(([key, label]) => {
                  const selected = key === slug || aliases[slug] === key;
                  return (
                    <li key={key}>
                      <Link
                        className={`${styles.menuOption} ${selected ? styles.menuOptionSelected : ""}`}
                        href={`/categories/${key}`}
                        aria-current={selected ? "page" : undefined}
                      >
                        <span>{label}</span>
                        {selected && <Check size={16} aria-hidden="true" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>

            <span className={styles.productCount}>
              <Tag size={15} aria-hidden="true" />
              <span>{totalCount} Products</span>
            </span>

            <div className={styles.sortWrapper}>
              <span className={styles.sortByLabel} aria-hidden="true">
                Sort by:
              </span>
              <details name="category-toolbar" className={styles.sortGroup}>
                <summary className={styles.toolbarPill}>
                  <ArrowDownUp size={15} aria-hidden="true" />
                  <span className="sr-only">Sort by:</span>
                  <span>{sortLabels[sort]}</span>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className={styles.pillChevron}
                  />
                </summary>
                <ul className={`${styles.dropdown} ${styles.sortDropdown}`}>
                  {(Object.keys(sortLabels) as (keyof typeof sortLabels)[]).map(
                    (key) => (
                      <li key={key}>
                        <Link
                          className={`${styles.menuOption} ${key === sort ? styles.menuOptionSelected : ""}`}
                          href={pageHref(1, key)}
                          aria-current={key === sort ? "true" : undefined}
                        >
                          <span>{sortLabels[key]}</span>
                          {key === sort && (
                            <Check size={16} aria-hidden="true" />
                          )}
                        </Link>
                      </li>
                    ),
                  )}
                </ul>
              </details>
            </div>
          </div>

          {hasApiProducts ? (
            <ul className={styles.productGrid}>
              {apiProducts.map((product) => {
                const [fallbackImage] = getProductImages(product);
                const firstImage = product.images[0];
                const productImage = isDc
                  ? firstImage?.originalUrl ||
                    firstImage?.imageUrl ||
                    firstImage?.displayUrl ||
                    fallbackImage
                  : fallbackImage;
                const original = Number(product.basePrice);
                const current = Number(product.finalPrice);
                const discount =
                  original > current
                    ? Math.round((1 - current / original) * 100)
                    : 0;
                return (
                  <li key={product.id} className={styles.productItem}>
                    <Link
                      href={`/products/${encodeURIComponent(product.id)}`}
                      prefetch={false}
                      className={styles.productLink}
                    >
                      <div className={styles.productMedia}>
                        {productImage ? (
                          <Image
                            src={productImage}
                            alt=""
                            fill
                            unoptimized
                            sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                            className={`${styles.productImage} ${product.adultcontent === true ? "blur-[6px]" : ""}`}
                          />
                        ) : (
                          <span className={styles.noImageFallback}>
                            No image available
                          </span>
                        )}
                        {discount > 0 && (
                          <span className={styles.discountBadge}>
                            -{discount}%
                          </span>
                        )}
                      </div>
                      <h2 className={styles.productName}>{product.name}</h2>
                      <p className={styles.priceRow}>
                        {discount > 0 && (
                          <s className={styles.oldPrice}>
                            {price.format(original)}
                          </s>
                        )}
                        <span className={styles.currentPrice}>
                          {price.format(current)}
                        </span>
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : shouldUseMarvelFallback && fallbackProducts.length > 0 ? (
            <ul className={styles.productGrid}>
              {fallbackProducts.map((item) => (
                <li
                  key={`fallback-${item.order}`}
                  className={styles.productItem}
                >
                  <div
                    className={`${styles.productLink} ${styles.productCardStatic}`}
                  >
                    <div className={styles.productMedia}>
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                        className={styles.productImage}
                      />
                      {item.discountPercent > 0 && (
                        <span className={styles.discountBadge}>
                          -{item.discountPercent}%
                        </span>
                      )}
                    </div>
                    <h2 className={styles.productName}>{item.name}</h2>
                    <p className={styles.priceRow}>
                      <s className={styles.oldPrice}>
                        {price.format(item.basePrice)}
                      </s>
                      <span className={styles.currentPrice}>
                        {price.format(item.finalPrice)}
                      </span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.emptyState}>No products found in {name}.</p>
          )}

          {!shouldUseMarvelFallback &&
            (meta?.hasPreviousPage || meta?.hasNextPage) && (
              <nav
                aria-label="Category product pages"
                className={styles.pagination}
              >
                {meta.hasPreviousPage && (
                  <Link href={pageHref(page - 1)} className={styles.pageButton}>
                    Previous page
                  </Link>
                )}
                {meta.hasNextPage && (
                  <Link href={pageHref(page + 1)} className={styles.pageButton}>
                    Next page
                  </Link>
                )}
              </nav>
            )}
        </div>
      </main>
      <div className={styles.footerFade}>
        <Footer
          compact
          brandDescription={
            isDc
              ? "Discover our unique anime and superhero collection us since 2024"
              : undefined
          }
        />
      </div>
    </div>
  );
}
