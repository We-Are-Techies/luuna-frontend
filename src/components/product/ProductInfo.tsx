"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, RefreshCw, ShoppingCart, Truck } from "lucide-react";

import { useCart } from "@/components/Cart/cart-items";
import { addCartItem } from "@/services/cart";
import type { StorefrontProduct } from "@/services/storefront-products";

import RatingRow from "./RatingRow";

interface ProductInfoProps {
  product: StorefrontProduct;
}

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

export const ProductInfo: React.FC<ProductInfoProps> = ({ product }) => {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);
  const { cart, error, loading, updating, update } = useCart();
  const isInCart = cart?.items.some(({ id }) => id === product.id);
  const cartBusy = loading || updating;

  const {
    name,
    shortDescription,
    rating,
    reviewCount,
    availableStock,
    productSize,
    brand,
  } = product;
  const inStock = availableStock > 0;
  const basePrice = Number(product.basePrice);
  const finalPrice = Number(product.finalPrice);
  const description = product.description ?? "";

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((q) => q - 1);
    }
  };

  const handleIncrement = () => {
    setQuantity((q) => Math.min(q + 1, availableStock));
  };

  const handleAddToCart = (goToCart: boolean) =>
    update(async () => {
      const data = await addCartItem(product.id, quantity);
      toast.success("Added to your cart.");
      if (goToCart) router.push("/cart");
      return data;
    });

  const descriptionPreview =
    description.length > 280 ? description.slice(0, 280) + "..." : description;

  return (
    <div className="flex flex-col text-white w-full">
      {/* Title & Subtitle */}
      <div>
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-white">
          {name}
        </h1>
        {product.adultcontent && (
          <p className="mt-2 inline-flex items-center rounded-full border border-red-400/40 bg-red-500/10 px-2.5 py-1 text-xs font-bold tracking-wide text-red-300">
            18+ · Adults only
          </p>
        )}
        {shortDescription && (
          <p className="text-gray-300 italic text-xs sm:text-sm md:text-base mt-1 sm:mt-1.5 font-normal">
            {shortDescription}
          </p>
        )}
      </div>

      {/* Ratings, Reviews & Stock Status */}
      <div className="flex items-center flex-wrap gap-2 text-xs sm:text-sm mt-2.5 sm:mt-3">
        <RatingRow rating={rating} reviewCount={reviewCount} />
        <span className="text-gray-600">|</span>
        <span
          className={
            inStock ? "text-purple-900 font-medium" : "text-red-400 font-medium"
          }
        >
          {inStock ? "In Stock" : "Out of Stock"}
        </span>
      </div>

      {/* Pricing */}
      <div className="flex items-baseline gap-2.5 sm:gap-3 mt-3 sm:mt-4">
        {basePrice > finalPrice && (
          <del className="text-gray-400 text-base sm:text-lg md:text-xl font-medium">
            {priceFormatter.format(basePrice)}
          </del>
        )}
        <span className="text-lg sm:text-lg md:text-xl font-black text-white tracking-tight">
          {priceFormatter.format(finalPrice)}
        </span>
      </div>

      {/* Specifications / Metadata */}
      <div className="mt-3 sm:mt-4 space-y-1 sm:space-y-1.5 text-xs sm:text-sm text-gray-200">
        {productSize && (
          <div>
            <span className="font-semibold text-white">Size:</span>{" "}
            {productSize}
          </div>
        )}
        {brand && (
          <div>
            <span className="font-semibold text-white">Brand:</span>{" "}
            {brand.name}
          </div>
        )}
      </div>

      {/* Description */}
      <div className="mt-3 sm:mt-4 text-xs sm:text-sm leading-relaxed text-gray-300 font-light">
        <p className="inline">
          {isExpanded ? description : descriptionPreview}
        </p>{" "}
        {description.length > 280 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-white font-bold hover:underline inline cursor-pointer ml-1"
          >
            {isExpanded ? "Read less" : "Read more..."}
          </button>
        )}
      </div>

      {/* Quantity & Add to Cart Section */}
      <div className="mt-5 sm:mt-6 flex flex-col gap-2.5 sm:gap-3.5">
        {isInCart && (
          <Link
            href="/cart"
            className="flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-extrabold uppercase tracking-wider text-black hover:bg-gray-100"
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            Go to Cart
          </Link>
        )}
        {inStock && !isInCart && (
          <>
            <div className="text-md text-gray-300 font-semibold">Quantity</div>

            <div className="flex flex-row items-center gap-2 sm:gap-3">
              {/* Quantity Selector */}
              <div className="inline-grid grid-cols-[1fr_1.6fr_1fr] w-36 sm:w-44 h-11 sm:h-12 rounded-lg border border-white/80 bg-[#160B2A] overflow-hidden shrink-0">
                <button
                  type="button"
                  onClick={handleDecrement}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="flex items-center justify-center text-white hover:bg-white/90 hover:text-purple-950 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <span className="flex items-center justify-center border-x border-white/80 text-white text-base sm:text-lg select-none">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={handleIncrement}
                  disabled={quantity >= availableStock}
                  aria-label="Increase quantity"
                  className="flex items-center justify-center bg-white/10 text-white hover:bg-white/90 hover:text-purple-950 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart Button */}
              <button
                onClick={() => void handleAddToCart(false)}
                disabled={cartBusy}
                className="flex-1 bg-white hover:bg-gray-100 text-black font-extrabold uppercase rounded-lg px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.98] shadow-md cursor-pointer text-xs sm:text-sm tracking-wider"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-5 h-5 shrink-0"
                  aria-hidden="true"
                >
                  <path d="M11 9h2V6h3V4h-3V1h-2v3H8v2h3v3zm-4 9c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2zm-9.83-3.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.86-7.01L19.42 4h-.01l-1.1 2-2.76 5H8.53l-.13-.27L6.16 6l-.95-2-.94-2H1v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.13 0-.25-.11-.25-.25z" />
                </svg>
                <span className="truncate">ADD TO CART</span>
              </button>
            </div>

            {/* Buy Now Button */}
            <button
              onClick={() => void handleAddToCart(true)}
              disabled={cartBusy}
              className="w-full bg-white hover:bg-gray-100 text-black font-extrabold uppercase rounded-lg py-2.5 sm:py-3 text-center transition-all duration-150 active:scale-[0.98] shadow-md cursor-pointer text-xs sm:text-sm tracking-wider [-webkit-text-stroke:1.5px_currentColor] mt-1"
            >
              BUY NOW
            </button>
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-200">
            {error}
          </p>
        )}
        {cart?.notices.map((notice, index) => (
          <p key={index} role="status" className="text-sm text-gray-300">
            {notice}
          </p>
        ))}
      </div>

      {/* Additional Information Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 mt-4 sm:mt-5">
        {/* PAN India Delivery Card */}
        <div className="bg-white rounded-xl px-3 py-3 min-h-[76px] flex flex-col items-center justify-center text-center shadow-md">
          <div className="flex items-center gap-2 text-black">
            <svg
              viewBox="0 0 32 24"
              className="w-8 h-6 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 4h12v14h-5M20 9h5l5 5v4h-2M20 18h2" />
              <circle cx="12" cy="18" r="3" />
              <circle cx="25" cy="18" r="3" />
              <path d="M2 7h10M4 11h7M6 15h3" />
            </svg>
            <span className="font-medium text-sm sm:text-base leading-tight">
              PAN India Delivery
            </span>
          </div>
          <span className="text-black text-[11px] leading-snug mt-1">
            We deliver your fave collectibles
            <br />
            Across India
          </span>
        </div>

        {/* Replacement Card */}
        <div className="bg-white rounded-xl px-3 py-3 min-h-[76px] flex flex-col items-center justify-center text-center shadow-md">
          <div className="flex items-center gap-2 text-black">
            <RefreshCw className="w-6 h-6 shrink-0" />
            <span className="font-medium text-sm sm:text-base leading-tight">
              Replacement
            </span>
          </div>
          <a
            href="/replacement-policy"
            className="text-black text-[11px] leading-snug mt-1.5"
          >
            Free 7 days replacement
          </a>
        </div>
      </div>
    </div>
  );
};

export default ProductInfo;
