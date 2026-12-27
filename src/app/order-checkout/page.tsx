import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";

import Footer from "@/components/landing/Footer/Footer";
import Navbar from "@/components/landing/Navbar/Navbar";

import Checkout from "./Checkout";

import styles from "./page.module.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = { title: "Checkout" };

export default function OrderCheckoutPage() {
  return (
    <div className={`${poppins.className} ${styles.checkout}`}>
      <div className="relative z-50 w-full border-b border-gray-100 bg-white px-4 py-1.5 text-[#140824]">
        <div className="mx-auto flex max-w-7xl flex-row flex-wrap items-center justify-center gap-x-2 text-center text-[11px] font-normal leading-4 sm:text-xs">
          <span className="tracking-wide">
            Log in &amp; Unlock Your Exclusive Offer! -{" "}
            <span className="font-normal text-[#140824]">10% OFF</span>
          </span>
          <Link
            href="/login?redirect=/order-checkout"
            className="inline-flex items-center justify-center font-bold underline decoration-gray-400 underline-offset-2 transition-all duration-200 hover:decoration-[#140824]"
          >
            Login Now
          </Link>
        </div>
      </div>
      <Navbar checkout />
      <div className={styles.pattern} aria-hidden="true" />
      <div className={styles.body}>
        <Checkout />
        <Footer compact showPaymentStrip />
      </div>
    </div>
  );
}
