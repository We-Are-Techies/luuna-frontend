"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, Search, ShoppingCart, X } from "lucide-react";

import { useCart } from "@/components/Cart/cart-items";
import { useWishlist } from "@/hooks/use-wishlist";

import styles from "./Navbar.module.css";

const links = [
  { href: "#new-arrivals", label: "New Arrivals" },
  { href: "#category-title", label: "Category" },
  { href: "#top-picks", label: "Top Picks" },
];

export default function Navbar({
  checkout = false,
  productPage = false,
}: {
  checkout?: boolean;
  productPage?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cart } = useCart();
  const wishlistCount = useWishlist().productIds.length;
  const itemCount =
    cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return (
    <header
      className={[
        styles.header,
        checkout && styles.checkout,
        productPage && styles.productPage,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <nav className={styles.navbar}>
        <button
          className={styles.menuButton}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X size={23} />
          ) : checkout || productPage ? (
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="14" y2="18" />
            </svg>
          ) : (
            <Menu size={23} />
          )}
        </button>

        <form className={styles.searchBox} role="search" action="/">
          <Search size={20} />
          <input
            type="search"
            name="q"
            aria-label="Search collectibles"
            placeholder="Find your favorite toy..."
          />
          <kbd>↵</kbd>
        </form>

        <Link href="/" className={styles.logoWrapper} aria-label="Luuna home">
          <Image
            src="/images/luuna.png"
            alt="Luuna"
            width={2122}
            height={741}
            priority
            className={styles.logo}
          />
        </Link>

        <div className={styles.actions}>
          <Link
            href="/profile/wishlist"
            className={styles.cartLink}
            aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? "favorite" : "favorites"}`}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 23C11.5 21.6 4.2 16.5 4.2 10.9c0-3 2-5 4.8-5 2 0 3.7 1.1 5 2.9 1.3-1.8 3-2.9 5-2.9 2.8 0 4.8 2 4.8 5 0 5.6-7.3 10.7-9.8 12.1Z" />
            </svg>
            {wishlistCount > 0 && (
              <span className={styles.cartCount} aria-hidden="true">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </Link>
          <Link
            href="/cart"
            className={styles.cartLink}
            aria-label={`Shopping bag, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.shoppingCartIcon}
              aria-hidden="true"
            >
              <path d="M1.7 3.8h3.7l3.2 16.4h15.3M5.8 5.4h19.9l-2 9.5H7.6" />
              <circle
                cx="9.4"
                cy="24"
                r="1.6"
                fill="currentColor"
                stroke="none"
              />
              <circle
                cx="22.8"
                cy="24"
                r="1.6"
                fill="currentColor"
                stroke="none"
              />
            </svg>
            {itemCount > 0 && (
              <span className={styles.cartCount} aria-hidden="true">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </Link>
          <Link href="/profile" aria-label="Your account">
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="14.7" cy="8" r="4.3" />
              <path d="M5.5 24.8v-3a4.8 4.8 0 0 1 4.8-4.8h6.8a4.8 4.8 0 0 1 4.8 4.8v3" />
            </svg>
          </Link>
        </div>
      </nav>

      <div
        className={`${styles.menuPanel} ${menuOpen ? styles.menuPanelOpen : ""}`}
        id="primary-navigation"
      >
        {links.map((link) => (
          <Link
            href={checkout ? `/${link.href}` : link.href}
            key={link.href}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </Link>
        ))}
        <Link href="/cart" onClick={() => setMenuOpen(false)}>
          <ShoppingCart size={16} /> Your bag
        </Link>
      </div>
    </header>
  );
}
