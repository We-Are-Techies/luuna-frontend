import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Truck } from "lucide-react";

import { type CartItemType, formatCartPrice } from "../cart-items";

import styles from "./CartSummary.module.css";

export default function CartSummary({ items }: { items: CartItemType[] }) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const hasUnavailableItems = items.some(
    (item) => item.quantity > item.availableStock,
  );

  return (
    <aside className={styles.summary}>
      <h2 className={styles.title}>Order Summary</h2>

      <div className={styles.line}></div>

      <div className={styles.row}>
        <span>
          Subtotal ({quantity} {quantity === 1 ? "item" : "items"})
        </span>
        <span>{formatCartPrice(subtotal)}</span>
      </div>

      <div className={styles.row}>
        <span>Estimated Shipping</span>
        <span className={styles.free}>Free</span>
      </div>

      <div className={styles.row}>
        <span>Estimated Tax</span>
        <span>Calculated at checkout</span>
      </div>

      <div className={styles.line}></div>

      <div className={styles.total}>
        <span>Total</span>
        <strong>{formatCartPrice(subtotal)}</strong>
      </div>

      {hasUnavailableItems && (
        <p>Update or remove unavailable items before checkout.</p>
      )}
      {quantity > 0 && !hasUnavailableItems && (
        <Link href="/order-checkout" className={styles.checkoutButton}>
          <span>Proceed to Checkout</span>
          <Image
            src="/images/checkout/order-arrow.svg"
            alt=""
            width={16}
            height={16}
            unoptimized
          />
        </Link>
      )}

      <div className={styles.featureRow}>
        <div className={styles.feature}>
          <ShieldCheck />
          <span>Secure Payment</span>
        </div>

        <div className={styles.feature}>
          <Truck />
          <span>Free Delivery</span>
        </div>
      </div>
    </aside>
  );
}
