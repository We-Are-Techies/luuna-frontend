"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import {
  type CategorySuggestionItem,
  type ProductSearchResultItem,
  searchProducts,
} from "@/services/storefront-products";

import styles from "./Navbar.module.css";

const DEBOUNCE_MS = 275;
const MIN_QUERY_LENGTH = 2;

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function NavbarSearch() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastFetchedQueryRef = useRef<string>("");

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [products, setProducts] = useState<ProductSearchResultItem[]>([]);
  const [categories, setCategories] = useState<CategorySuggestionItem[]>([]);

  const closeDropdown = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();

    if (trimmed.length < MIN_QUERY_LENGTH) {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      lastFetchedQueryRef.current = "";
      setLoading(false);
      setError(null);
      setProducts([]);
      setCategories([]);
      setOpen(false);
      return;
    }

    if (trimmed === lastFetchedQueryRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoading(true);
      setError(null);
      setOpen(true);

      searchProducts({ q: trimmed, limit: 6 }, controller.signal)
        .then((result) => {
          if (controller.signal.aborted) return;
          lastFetchedQueryRef.current = trimmed;
          setProducts(result.products);
          setCategories(result.categories);
          setLoading(false);
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "AbortError") {
            return;
          }
          if (controller.signal.aborted) return;
          setError("Unable to load suggestions right now.");
          setProducts([]);
          setCategories([]);
          setLoading(false);
        });
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmed = query.trim();
      if (!trimmed) return;
      abortControllerRef.current?.abort();
      setOpen(false);
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    },
    [query, router],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    },
    [],
  );

  const trimmedQuery = query.trim();
  const showDropdown = open && trimmedQuery.length >= MIN_QUERY_LENGTH;

  return (
    <div ref={containerRef} className={styles.searchContainer}>
      <form
        className={styles.searchBox}
        role="search"
        action="/products"
        onSubmit={handleSubmit}
      >
        <button
          type="submit"
          className={styles.searchSubmit}
          aria-label="Submit search"
        >
          <Search size={20} />
        </button>
        <input
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => {
            if (trimmedQuery.length >= MIN_QUERY_LENGTH) {
              setOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-label="Search collectibles"
          aria-expanded={showDropdown}
          aria-controls="navbar-search-suggestions"
          placeholder="Find your favorite toy..."
        />
        <kbd>↵</kbd>
      </form>

      {showDropdown && (
        <div
          id="navbar-search-suggestions"
          className={styles.searchDropdown}
          role="region"
          aria-label="Search suggestions"
        >
          {loading && (
            <div className={styles.searchState}>Searching collectibles...</div>
          )}

          {!loading && error && (
            <div className={styles.searchState}>{error}</div>
          )}

          {!loading &&
            !error &&
            products.length === 0 &&
            categories.length === 0 && (
              <div className={styles.searchState}>
                No results found for &ldquo;{trimmedQuery}&rdquo;
              </div>
            )}

          {!loading && !error && categories.length > 0 && (
            <div className={styles.searchSection}>
              <div className={styles.searchSectionTitle}>Categories</div>
              <div className={styles.categoryChips}>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/categories/${encodeURIComponent(category.slug)}`}
                    className={styles.categoryChip}
                    onClick={closeDropdown}
                  >
                    <span>{category.name}</span>
                    <span className={styles.categoryCount}>
                      {category.count}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <div className={styles.searchSection}>
              <div className={styles.searchSectionTitle}>Products</div>
              <ul className={styles.productSuggestions}>
                {products.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={`/products/${encodeURIComponent(product.id)}`}
                      className={styles.productSuggestionItem}
                      onClick={closeDropdown}
                    >
                      <div className={styles.suggestionThumb}>
                        {product.thumbnail ? (
                          <Image
                            src={product.thumbnail}
                            alt=""
                            width={40}
                            height={40}
                            unoptimized
                            className={`${styles.suggestionThumbImg} ${product.adultcontent ? "blur-[4px]" : ""}`}
                          />
                        ) : (
                          <span className={styles.suggestionNoImg}>No img</span>
                        )}
                      </div>
                      <div className={styles.suggestionMeta}>
                        <span className={styles.suggestionName}>
                          {product.name}
                        </span>
                        {product.category && (
                          <span className={styles.suggestionCategory}>
                            {product.category.name}
                          </span>
                        )}
                      </div>
                      <span className={styles.suggestionPrice}>
                        {priceFormatter.format(product.price)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={`/products?q=${encodeURIComponent(trimmedQuery)}`}
                className={styles.viewAllLink}
                onClick={closeDropdown}
              >
                View all results for &ldquo;{trimmedQuery}&rdquo;
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default memo(NavbarSearch);
