"use client";

import { useState } from "react";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";

import CheckoutSection from "../CheckoutSection/CheckoutSection";

import styles from "./PaymentMethod.module.css";

const paymentMethods = [
  {
    id: "credit-card",
    label: "Credit Card",
    icon: "/images/checkout/credit-card.svg",
    width: 24,
    height: 24,
  },
  {
    id: "debit-card",
    label: "Debit Card",
    icon: "/images/checkout/debit-card.svg",
    width: 24,
    height: 24,
  },
  {
    id: "upi",
    label: "UPI",
    icon: "/images/checkout/upi.svg",
    width: 56,
    height: 15,
  },
] as const;

export default function PaymentMethod() {
  const [selectedMethod, setSelectedMethod] =
    useState<(typeof paymentMethods)[number]["id"]>("credit-card");
  const activeLabel =
    paymentMethods.find((m) => m.id === selectedMethod)?.label ?? "your";

  return (
    <CheckoutSection title="Payment Method">
      <div
        className={styles.paymentTabs}
        role="radiogroup"
        aria-label="Preferred payment method"
      >
        {paymentMethods.map((method) => (
          <label key={method.id} className={styles.tab}>
            <input
              type="radio"
              name="preferredPaymentMethod"
              value={method.id}
              checked={selectedMethod === method.id}
              onChange={() => setSelectedMethod(method.id)}
            />
            <Image
              src={method.icon}
              alt={method.id === "upi" ? method.label : ""}
              width={method.width}
              height={method.height}
              unoptimized
            />
            {method.id !== "upi" && <span>{method.label}</span>}
          </label>
        ))}
      </div>
      <div className={styles.paymentDetails}>
        <ShieldCheck aria-hidden="true" size={24} />
        <div>
          <p>Pay securely with Razorpay</p>
          <span>
            Choose {activeLabel} or another supported method when Razorpay
            Checkout opens.
          </span>
        </div>
      </div>
    </CheckoutSection>
  );
}
