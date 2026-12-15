"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { useCart } from "@/components/Cart/cart-items";
import CartItem from "@/components/Cart/CartItem/CartItem";
import CartProductCard from "@/components/Cart/CartProductCard/CartProductCard";
import CartSummary from "@/components/Cart/CartSummary/CartSummary";
import ProductSlider from "@/components/Cart/ProductSlider/ProductSlider";
import Footer from "@/components/landing/Footer/Footer";
import Navbar from "@/components/landing/Navbar/Navbar";
import { CartSkeleton } from "@/components/loading/StorefrontSkeletons";
import { apiClient } from "@/services/api-client";
import { removeCartItem, setCartItemQuantity } from "@/services/cart";

import styles from "./page.module.css";

interface SliderProduct {
  id?: string | undefined;
  name: string;
  oldPrice?: string | undefined;
  price: number;
  discountPercent?: number | undefined;
  image: string;
  href?: string | undefined;
}

interface ApiSectionProduct {
  id: string;
  name: string;
  basePrice: number | string;
  finalPrice: number | string;
  imageUrl: string | null;
}

const pairFallbackProducts: SliderProduct[] = [
  {
    name: "Ryuk Death Note Collectible",
    oldPrice: "₹2999",
    price: 2399,
    discountPercent: 20,
    image: "/images/pairs-Image/pair1.png",
  },
  {
    name: "Megumi Jujutsu Kaisen Chibi",
    oldPrice: "₹1899",
    price: 1519,
    discountPercent: 20,
    image: "/images/pairs-Image/pair2.png",
  },
  {
    name: "Goku & Gohan Duo Figure",
    oldPrice: "₹3499",
    price: 2799,
    discountPercent: 20,
    image: "/images/pairs-Image/pair3.png",
  },
  {
    name: "Spider-Man Chibi Duo Set",
    oldPrice: "₹2499",
    price: 1999,
    discountPercent: 20,
    image: "/images/pairs-Image/pair4.png",
  },
  {
    name: "Roronoa Zoro Action Figure",
    oldPrice: "₹3299",
    price: 2639,
    discountPercent: 20,
    image: "/images/top-picks/pick-1.jpg",
  },
  {
    name: "Spider-Verse Twin Figures",
    oldPrice: "₹2799",
    price: 2239,
    discountPercent: 20,
    image: "/images/top-picks/pick-4.jpg",
  },
];

const accessoriesFallbackProducts: SliderProduct[] = [
  {
    name: "Chibi Hero Keychain Pack",
    oldPrice: "₹1299",
    price: 999,
    discountPercent: 23,
    image: "/images/shopping-cart/Toy1-cart.png",
  },
  {
    name: "Collector Display Stand",
    oldPrice: "₹1499",
    price: 1199,
    discountPercent: 20,
    image: "/images/shopping-cart/Toy2-cart.png",
  },
  {
    name: "Mini Bobblehead Accessory",
    oldPrice: "₹999",
    price: 799,
    discountPercent: 20,
    image: "/images/shopping-cart/Toy3-cart.png",
  },
  {
    name: "Die-Cast Supercar Model",
    oldPrice: "₹2199",
    price: 1759,
    discountPercent: 20,
    image: "/images/top-picks/pick-2.jpg",
  },
  {
    name: "Alpine F1 Collector Set",
    oldPrice: "₹2899",
    price: 2319,
    discountPercent: 20,
    image: "/images/top-picks/pick-3.jpg",
  },
  {
    name: "Luuna Mystery Toy Box",
    oldPrice: "₹1999",
    price: 1599,
    discountPercent: 20,
    image: "/images/recommendation-toy.png",
  },
];

function mapApiProducts(list: ApiSectionProduct[]): SliderProduct[] {
  return list
    .filter((item) => Boolean(item.imageUrl))
    .map((item) => {
      const base = Number(item.basePrice);
      const final = Number(item.finalPrice);
      const hasDiscount = base > final && base > 0;
      return {
        id: item.id,
        name: item.name,
        oldPrice: hasDiscount ? `₹${Math.round(base)}` : undefined,
        price: Math.round(final),
        discountPercent: hasDiscount ? Math.round((1 - final / base) * 100) : 0,
        image: item.imageUrl!,
        href: `/products/${encodeURIComponent(item.id)}`,
      };
    });
}

export default function CartPage() {
  const { cart, error, loading, updating, reload, update } = useCart();
  const [pairItems, setPairItems] =
    useState<SliderProduct[]>(pairFallbackProducts);
  const [accessoryItems, setAccessoryItems] = useState<SliderProduct[]>(
    accessoriesFallbackProducts,
  );

  useEffect(() => {
    let active = true;

    async function loadSuggestions() {
      try {
        const res = await apiClient<{ data: ApiSectionProduct[] }>(
          "/products/new-arrivals",
          { cache: "no-store", signal: AbortSignal.timeout(5000) },
        );
        const mapped = mapApiProducts(res.data ?? []);
        if (active && mapped.length > 0) setPairItems(mapped);
      } catch {
        // Keep local fallback products when API is unavailable
      }

      try {
        const res = await apiClient<{ data: ApiSectionProduct[] }>(
          "/products/accessories",
          { cache: "no-store", signal: AbortSignal.timeout(5000) },
        );
        const mapped = mapApiProducts(res.data ?? []);
        if (active && mapped.length > 0) setAccessoryItems(mapped);
      } catch {
        // Keep local fallback products when API is unavailable
      }
    }

    void loadSuggestions();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={styles.shell}>
      <Navbar checkout />
      <div className={styles.pattern} aria-hidden="true" />

      <div className={styles.body}>
        <main className={styles.page}>
          <div className={styles.headingRow}>
            <Link
              href="/"
              className={styles.backButton}
              aria-label="Back to Home"
            >
              <Image
                src="/images/checkout/back-arrow.svg"
                alt=""
                width={30}
                height={22}
                unoptimized
              />
            </Link>
            <h1>Your Shopping Cart</h1>
          </div>
          {loading && <CartSkeleton />}
          {error && !loading && (
            <p role="alert" className="mb-4">
              {error}{" "}
              <button type="button" onClick={reload} className="underline">
                Refresh cart
              </button>
            </p>
          )}
          {!loading && cart && (
            <>
              {cart.notices.length > 0 && (
                <ul
                  className="mb-4 list-inside list-disc"
                  aria-label="Cart adjustments"
                >
                  {cart.notices.map((notice, index) => (
                    <li key={index}>{notice}</li>
                  ))}
                </ul>
              )}
              {cart.items.length === 0 ? (
                <p>
                  Your cart is empty.{" "}
                  <Link href="/products" className="underline">
                    Browse products
                  </Link>
                </p>
              ) : (
                <div className={styles.cartLayout}>
                  <div className={styles.cartList}>
                    {cart.items.map((item) => (
                      <CartItem
                        key={item.id}
                        item={item}
                        disabled={updating}
                        onIncrease={() =>
                          void update(() =>
                            setCartItemQuantity(item.id, item.quantity + 1),
                          )
                        }
                        onDecrease={() =>
                          void update(() =>
                            setCartItemQuantity(
                              item.id,
                              Math.min(item.availableStock, item.quantity - 1),
                            ),
                          )
                        }
                        onDelete={() =>
                          void update(() => removeCartItem(item.id))
                        }
                      />
                    ))}
                  </div>
                  <CartSummary items={cart.items} />
                </div>
              )}
            </>
          )}

          <ProductSlider title="PAIR'S WITH YOU">
            {pairItems.map((item, idx) => (
              <CartProductCard
                key={item.id ?? `pair-${idx}`}
                name={item.name}
                oldPrice={item.oldPrice}
                price={item.price}
                discountPercent={item.discountPercent}
                image={item.image}
                href={item.href}
              />
            ))}
          </ProductSlider>

          <ProductSlider title="ACCESSORIES">
            {accessoryItems.map((item, idx) => (
              <CartProductCard
                key={item.id ?? `acc-${idx}`}
                name={item.name}
                oldPrice={item.oldPrice}
                price={item.price}
                discountPercent={item.discountPercent}
                image={item.image}
                href={item.href}
              />
            ))}
          </ProductSlider>
        </main>
        <Footer compact showPaymentStrip />
      </div>
    </div>
  );
}
