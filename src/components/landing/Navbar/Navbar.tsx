"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, ShoppingBag, X } from "lucide-react";

import { useCart } from "@/components/Cart/cart-items";
import { useWishlist } from "@/hooks/use-wishlist";

import logo from "../../../assets/Images/Logo.png";
import shopping from "../../../assets/Images/ShoppingCart.svg";
import user from "../../../assets/Images/user.svg";
import wishlist from "../../../assets/Images/Wishlist.svg";

import styles from "./Navbar.module.css";

const links = [
  { href: "#new-arrivals", label: "New Arrivals" },
  { href: "#category-title", label: "Category" },
  { href: "#top-picks", label: "Top Picks" },
];

export default function Navbar({
  checkout = false,
  productView = false,
}: {
  checkout?: boolean;
  productView?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cart } = useCart();
  const wishlistCount = useWishlist().productIds.length;
  const itemCount =
    cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return (
    <header
      className={
        checkout ? `${styles.header} ${styles.checkout}` : styles.header
      }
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
          ) : (
            <svg
              viewBox="0 0 24 24"
              width={23}
              height={23}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="3" y1="5" x2="21" y2="5" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="19" x2="16" y2="19" />
            </svg>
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
          <Image src={logo} alt="Luuna" priority className={styles.logo} />
        </Link>

        <div className={styles.actions}>
          <Link
            href="/profile/wishlist"
            className={styles.cartLink}
            aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? "favorite" : "favorites"}`}
          >
            <Image src={wishlist} alt="" width={21} height={21} unoptimized />
            {wishlistCount > 0 && (
              <span className={styles.cartCount} aria-hidden="true">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </Link>
          {productView ? (
            <>
              <Link
                href="/cart"
                className={styles.cartLink}
                aria-label={`Shopping bag, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
              >
                <Image
                  src={shopping}
                  alt=""
                  width={21}
                  height={21}
                  unoptimized
                />
                {itemCount > 0 && (
                  <span className={styles.cartCount} aria-hidden="true">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </Link>
              <Link href="/profile" aria-label="Your account">
                <Image src={user} alt="" width={21} height={21} unoptimized />
              </Link>
            </>
          ) : (
            <>
              <Link href="/profile" aria-label="Your account">
                <Image src={user} alt="" width={21} height={21} unoptimized />
              </Link>
              <Link
                href="/cart"
                className={styles.cartLink}
                aria-label={`Shopping bag, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
              >
                <Image
                  src={shopping}
                  alt=""
                  width={21}
                  height={21}
                  unoptimized
                />
                {itemCount > 0 && (
                  <span className={styles.cartCount} aria-hidden="true">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </Link>
            </>
          )}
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
          <ShoppingBag size={16} /> Your bag
        </Link>
      </div>
    </header>
  );
}
