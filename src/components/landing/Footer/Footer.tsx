import { Poppins } from "next/font/google";
import Image from "next/image";
import Link from "next/link";

import facebookIcon from "../../../assets/Images/Facebook.svg";
import gpay from "../../../assets/Images/Gpay.svg";
import india from "../../../assets/Images/india.png";
import instagramIcon from "../../../assets/Images/instagram.svg";
import sendemail from "../../../assets/Images/Send Mail.svg";
import twitterIcon from "../../../assets/Images/tiwitter.svg";
import whatsappIcon from "../../../assets/Images/Whatapp.svg";
import { env } from "../../../config/env";

import styles from "./Footer.module.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const paymentLogos = [
  { name: "Paytm", file: "paytm", width: 52, height: 16 },
  { name: "PhonePe", file: "phonepe", width: 22, height: 22 },
  { name: "Google Pay", file: "google-pay", width: 52, height: 24 },
  { name: "Mastercard", file: "mastercard", width: 26, height: 16 },
  { name: "Visa", file: "visa", width: 50, height: 16 },
];

const landingAssetsBaseUrl = `${env.s3BaseUrl.replace(/\/$/, "")}/assets/landing-assets`;

const informationLinks = [
  { label: "About Us", href: "/about" },
  { label: "My Account", href: "/profile" },
  { label: "Contact Us", href: "mailto:luuna@gmail.com" },
];

const policyLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Shipping & Delivery", href: "/shipping" },
  { label: "Replacement Policy", href: "/replacement-policy" },
];

export default function Footer({
  compact = false,
  showPaymentStrip = false,
}: {
  compact?: boolean;
  showPaymentStrip?: boolean;
}) {
  return (
    <div
      className={`${styles.footerFrame} ${compact ? styles.compactFrame : ""}`}
    >
      <footer
        className={`${styles.footer} ${poppins.className} ${compact ? styles.compact : ""} ${showPaymentStrip ? styles.productViewFooter : ""}`}
      >
        {!compact && (
          <section className={styles.welcome} aria-labelledby="footer-welcome">
            <div className={styles.welcomeCopy}>
              <h2 id="footer-welcome">
                Welcome to
                <br />
                LÚUNA
              </h2>
              <p>
                Discover unique Anime, Marvel, and DC products that blend
                elegance with a funky twist for every fan.
              </p>
              <Link href="#top-picks" className={styles.shopButton}>
                Shop
              </Link>
            </div>

            <div
              className={styles.gallery}
              aria-label="Luuna collection highlights"
            >
              <Image
                src={`${landingAssetsBaseUrl}/wall_poster_image.png`}
                alt="A fantasy collectible figure from the Luuna collection"
                width={1325}
                height={1187}
                sizes="(max-width: 600px) 44vw, 230px"
                loading="lazy"
                unoptimized
              />
              <Image
                src={`${landingAssetsBaseUrl}/car_truck_image.png`}
                alt="An anime-inspired collector necklace"
                width={1254}
                height={1254}
                sizes="(max-width: 600px) 44vw, 230px"
                loading="lazy"
                unoptimized
              />
            </div>
          </section>
        )}

        <div className={styles.footerContent}>
          <section
            className={styles.brandColumn}
            aria-labelledby="footer-brand"
          >
            <div className={styles.brandTitle}>
              <h2 id="footer-brand">VIBRANCE</h2>
              <span className={styles.brandIcon}>
                <Image
                  src={
                    compact
                      ? "/images/checkout/vibrance.png"
                      : `${landingAssetsBaseUrl}/ellipse.png`
                  }
                  alt=""
                  width={2122}
                  height={741}
                  sizes="34px"
                  unoptimized
                />
              </span>
            </div>
            <p>
              Discover our unique anime and superhero collection with us since
              2024.
            </p>
            <p className={styles.followTitle}>Follow Us</p>
            <div className={styles.socialLinks} aria-label="Social media links">
              <a href="#facebook" aria-label="Facebook">
                <Image src={facebookIcon} alt="" width={16} height={16} />
              </a>
              <a href="#instagram" aria-label="Instagram">
                <Image src={instagramIcon} alt="" width={16} height={16} />
              </a>
              <a href="#x" aria-label="X">
                <Image src={twitterIcon} alt="" width={16} height={16} />
              </a>
              <a href="#whatsapp" aria-label="WhatsApp">
                <Image src={whatsappIcon} alt="" width={16} height={16} />
              </a>
            </div>
          </section>

          <nav className={styles.footerColumn} aria-label="More information">
            <h2>NEED HELP</h2>
            {informationLinks.map((link) => (
              <Link href={link.href} key={link.label}>
                {link.label}
              </Link>
            ))}
          </nav>

          <nav className={styles.footerColumn} aria-label="Policies">
            <h2>MORE INFO</h2>
            {policyLinks.map((link) => (
              <Link href={link.href} key={link.label} prefetch={false}>
                {link.label}
              </Link>
            ))}
          </nav>

          <section className={styles.support} aria-labelledby="footer-support">
            <h2 id="footer-support">SUPPORT</h2>
            <a href="tel:+916379736059">+91 63797 36059</a>
            <a href="tel:+919444116084">+91 94441 16084</a>
            <div className={styles.subscribe}>
              <Image
                src={sendemail}
                alt="Email box labeled Enter your email with a send icon"
                width={302}
                height={48}
                unoptimized
              />
            </div>
          </section>
        </div>

        {showPaymentStrip ? (
          <div className={styles.bottomBar}>
            <div className={styles.paymentStrip}>
              <div className={styles.paymentGroup}>
                <span>100% Secure Payment</span>
                <div className={styles.paymentLogos}>
                  {paymentLogos.map(({ name, file, width, height }) => (
                    <Image
                      key={file}
                      src={`/images/checkout/${file}.svg`}
                      alt={name}
                      width={width}
                      height={height}
                      unoptimized
                    />
                  ))}
                </div>
              </div>
              <div className={styles.shippingPartner}>
                <span>Our Shipping Partner</span>
              </div>
            </div>

            <div className={styles.copyrightRight}>
              <p style={{ margin: 0 }}>
                All artworks posted on this website are intended as fan art,
                submitted by independent artists, and are not purported to be
                official.
              </p>
              <p style={{ margin: "2px 0 0" }}>Copyright © 2026 Luuna</p>
            </div>
          </div>
        ) : compact ? (
          <div className={styles.copyright}>
            <p style={{ margin: 0 }}>
              All artworks posted on this website are intended as fan art,
              submitted by independent artists, and are not purported to be
              official.
            </p>
          </div>
        ) : (
          <div className={styles.homeBottomBar}>
            <div className={styles.homeBottomBarContent}>
              <div className={styles.paymentRow}>
                <div
                  className={styles.paymentMethods}
                  role="group"
                  aria-label="Accepted payment methods"
                >
                  <span>100% Secure Payment:</span>
                  <Image
                    src={gpay}
                    alt="Paytm, PhonePe, Google Pay, Mastercard, and Visa"
                    width={90}
                    height={23}
                    unoptimized
                  />
                </div>
                <div className={styles.shippingPartner}>
                  <span>Our Shipping Partner:</span>
                  <Image
                    src={india}
                    alt="Shipping partner logo"
                    width={24}
                    height={14}
                  />
                </div>
              </div>
              <div className={styles.copyrightText}>
                <p className={styles.copyrightDisclaimer}>
                  All artworks posted on this website are intended as fan art
                  and are submitted by independent artists from around the world
                  and are not purported to be
                  <br />
                  official merchandise unless indicated otherwise. If you have
                  any issues regarding the artwork, do write in to us at
                  care@luuna.xyz.
                </p>
                <p className={styles.copyrightYear}>Copyright © 2026 Luuna</p>
              </div>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
}
