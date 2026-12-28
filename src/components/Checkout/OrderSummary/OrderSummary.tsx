import Image from "next/image";

import {
  type CartItemType,
  formatCartPrice,
} from "@/components/Cart/cart-items";

import styles from "./OrderSummary.module.css";

const paymentLogos = [
  { name: "Paytm", file: "paytm", width: 62, height: 19 },
  { name: "PhonePe", file: "phonepe", width: 27, height: 27 },
  { name: "Google Pay", file: "google-pay", width: 68, height: 36 },
  { name: "Mastercard", file: "mastercard", width: 30, height: 19 },
  { name: "Visa", file: "visa", width: 70, height: 23 },
];

export interface AppliedPromo {
  code: string;
  discountAmount: number;
  freeShipping?: boolean;
  shippingSavings?: number;
  totalSavings?: number;
}

export default function OrderSummary({
  items,
  shipping,
  busy,
  disabled,
  appliedPromo,
}: {
  items: CartItemType[];
  shipping: number;
  busy: boolean;
  disabled: boolean;
  appliedPromo?: AppliedPromo | null;
}) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const tax = items.reduce((sum, item) => sum + item.tax, 0);
  const discountAmount = appliedPromo
    ? Math.max(0, appliedPromo.discountAmount)
    : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const effectiveShipping =
    quantity === 0 ? 0 : appliedPromo?.freeShipping ? 0 : shipping;
  const totalSavings =
    appliedPromo?.totalSavings ??
    discountAmount +
      (appliedPromo?.freeShipping
        ? (appliedPromo.shippingSavings ?? shipping)
        : 0);

  return (
    <aside className={styles.summary} aria-labelledby="checkout-summary">
      <h2 id="checkout-summary">Order Summary</h2>

      {items.length ? (
        <ul className={styles.productList}>
          {items.map((item) => (
            <li key={item.id} className={styles.product}>
              {item.image ? (
                <Image
                  src={item.image}
                  alt=""
                  width={70}
                  height={70}
                  unoptimized
                  className={styles.productImage}
                />
              ) : (
                <div className={styles.productImage} aria-hidden="true" />
              )}
              <div>
                <strong>{item.name}</strong>
                <span>Qty: {item.quantity}</span>
              </div>
              <span>{formatCartPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.notice}>Your cart is empty.</p>
      )}

      <div className={styles.promoSection}>
        <label htmlFor="checkout-promo">Apply Promo Code</label>
        <div className={styles.promoRow}>
          <input
            id="checkout-promo"
            placeholder="Enter promo code"
            defaultValue={appliedPromo?.code ?? ""}
            className={appliedPromo ? styles.promoInputApplied : undefined}
            disabled
          />
          <button type="button" disabled>
            Apply
          </button>
        </div>
      </div>

      <dl className={styles.prices} aria-live="polite">
        <div>
          <dt className={styles.subtotalLabel}>
            Subtotal ({quantity} {quantity === 1 ? "item" : "items"})
            {discountAmount > 0 && (
              <span className={styles.savedBadge}>
                Saved {formatCartPrice(discountAmount)}
              </span>
            )}
          </dt>
          <dd className={styles.pricePair}>
            {discountAmount > 0 && (
              <s className={styles.originalPrice}>
                {formatCartPrice(subtotal)}
              </s>
            )}
            <span>{formatCartPrice(discountedSubtotal)}</span>
          </dd>
        </div>
        <div>
          <dt>Estimated Shipping</dt>
          <dd
            className={
              appliedPromo?.freeShipping && quantity
                ? styles.freeShipping
                : undefined
            }
          >
            {quantity
              ? appliedPromo?.freeShipping
                ? "FREE"
                : formatCartPrice(effectiveShipping)
              : "—"}
          </dd>
        </div>
        <div>
          <dt>Estimated Tax</dt>
          <dd>{formatCartPrice(tax)}</dd>
        </div>
        <div className={styles.total}>
          <dt>Grand Total</dt>
          <dd>
            {formatCartPrice(discountedSubtotal + tax + effectiveShipping)}
          </dd>
        </div>
        {totalSavings > 0 && (
          <div className={styles.savingsRow}>
            <dt>
              <span className={styles.savingsTitle}>Your total savings</span>
              {appliedPromo?.freeShipping &&
                (appliedPromo.shippingSavings ?? shipping) > 0 && (
                  <span className={styles.savingsNote}>
                    Includes{" "}
                    {formatCartPrice(appliedPromo.shippingSavings ?? shipping)}{" "}
                    savings through free delivery
                  </span>
                )}
            </dt>
            <dd className={styles.savingsAmount}>
              {formatCartPrice(totalSavings)}
            </dd>
          </div>
        )}
      </dl>

      <button
        type="submit"
        className={styles.placeOrder}
        disabled={busy || disabled}
        aria-describedby="checkout-availability"
      >
        {busy ? "Processing…" : "Place Order"}
        <Image
          src="/images/checkout/order-arrow.svg"
          alt=""
          width={16}
          height={16}
          unoptimized
        />
      </button>
      <p className={styles.secureText} id="checkout-availability">
        <Image
          src="/images/checkout/lock.svg"
          alt=""
          width={11}
          height={13}
          unoptimized
        />
        SSL Encrypted Secure Payment
      </p>
      <div className={styles.paymentLogos}>
        {paymentLogos.map(({ name, file, width, height }) => (
          <Image
            key={file}
            src={`/images/checkout/${file}.svg`}
            alt={name}
            width={width}
            height={height}
            className={file === "google-pay" ? styles.googlePay : undefined}
            unoptimized
          />
        ))}
      </div>
    </aside>
  );
}
