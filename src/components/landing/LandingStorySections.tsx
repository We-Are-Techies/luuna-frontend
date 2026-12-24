import { Suspense } from "react";
import localFont from "next/font/local";
import Image from "next/image";
import Link from "next/link";

import LandingProductCarousel, {
  toProductCard,
} from "@/components/landing/NewArrivals/LandingProductCarousel";
import {
  type ArrivalProduct,
  ProductCard,
} from "@/components/landing/NewArrivals/NewArrivals";
import { getS3AssetUrl } from "@/config";
import { fallbackShowcaseProducts } from "@/dummy-data/showcase-products";
import {
  getActiveProductPreview,
  getProductImages,
} from "@/services/storefront-products";

import Arrow from "../../assets/Images/Arrow.svg";
import wheelsArtwork from "../../assets/Images/Car.svg";

import styles from "./LandingStorySections.module.css";

const headingFont = localFont({
  src: "../../assets/fonts/black-han-sans.ttf",
  display: "swap",
  weight: "400",
});

const fallbackPrice = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  useGrouping: false,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const fallbackProductCards: ArrivalProduct[] = [
  ...fallbackShowcaseProducts,
  ...fallbackShowcaseProducts,
].map((product, index) => ({
  id: `fallback-${index}`,
  name: product.name,
  description: "",
  price: fallbackPrice.format(product.finalPrice),
  oldPrice: fallbackPrice.format(product.basePrice),
  discount: product.discountPercent,
  image: product.image,
}));

const categories = [
  {
    name: "Anime",
    src: getS3AssetUrl("assets/Categories-img/Anime.png"),
    href: "/categories/anime",
    hotspot: styles.hotspotAnime,
  },
  {
    name: "DC",
    src: getS3AssetUrl("assets/Categories-img/Dc.png"),
    href: "/categories/dc",
    hotspot: styles.hotspotDC,
  },
  {
    name: "Marvel",
    src: getS3AssetUrl("assets/Categories-img/Marvel.png"),
    href: "/categories/marvel",
    hotspot: styles.hotspotMarvel,
  },
  {
    name: "K-Pop",
    src: getS3AssetUrl("assets/Categories-img/K-Pop.png"),
    href: "/categories/kpop",
    hotspot: styles.hotspotKpop,
  },
  {
    name: "Nostalgia",
    src: getS3AssetUrl("assets/Categories-img/Nostalogia.png"),
    href: "/categories/nostalgia",
    hotspot: styles.hotspotNostalgia,
  },
  {
    name: "Wheels",
    src: wheelsArtwork,
    href: "/categories/wheels",
    hotspot: styles.hotspotWheels,
  },
];

function WhatsNewBanner() {
  return (
    <section
      id="whats-new"
      aria-labelledby="whats-new-title"
      className={`${styles.whatsNew} ${headingFont.className}`}
    >
      <h2 id="whats-new-title">WHAT’S NEW</h2>
      <div className={styles.whatsNewCarousel}>
        <Image
          src={getS3AssetUrl("assets/Lattest.png")}
          alt="Naruto overlooking a village framed by autumn leaves"
          width={1440}
          height={472}
          unoptimized
          className={styles.whatsNewImage}
        />
        <Image
          src={Arrow}
          alt=""
          aria-hidden="true"
          width={21}
          height={32}
          unoptimized
          className={`${styles.whatsNewArrow} ${styles.whatsNewPrevious}`}
        />
        <Image
          src={Arrow}
          alt=""
          aria-hidden="true"
          width={21}
          height={32}
          unoptimized
          className={`${styles.whatsNewArrow} ${styles.whatsNewNext}`}
        />
      </div>
      <div className={styles.whatsNewPagination} aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <span
            key={index}
            className={
              index === 0
                ? `${styles.whatsNewDot} ${styles.whatsNewActiveDot}`
                : styles.whatsNewDot
            }
          />
        ))}
      </div>
    </section>
  );
}

function CategoryGrid() {
  return (
    <section
      className={`${styles.categorySection} ${headingFont.className}`}
      aria-labelledby="category-title"
    >
      <div className={styles.contentWidth}>
        <div className={styles.sectionTitle}>
          <h2 id="category-title">CATEGORY</h2>
        </div>

        <div className={styles.categoryArtwork}>
          {categories.map(({ name, src, href, hotspot }) => (
            <Link
              key={href}
              href={href}
              className={`${styles.categoryHotspot} ${hotspot}`}
            >
              <Image
                src={src}
                alt={name}
                fill
                unoptimized
                sizes="(min-width: 1440px) 1280px, 89vw"
                className={styles.categoryArtworkImage}
              />
              <span className={styles.categoryLabel}>{name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function LandingProductGrid() {
  const products = await getActiveProductPreview().catch((error: unknown) => {
    console.error("Failed to load the landing product grid", error);
    return null;
  });
  const productCards =
    products && products.length > 0
      ? products.map((product, index) =>
          toProductCard({
            id: product.id,
            name: product.name,
            shortDescription: null,
            basePrice: Number(product.basePrice),
            finalPrice: Number(product.finalPrice),
            imageUrl: getProductImages(product)[0] ?? null,
            ...(product.adultcontent === undefined
              ? {}
              : { adultcontent: product.adultcontent }),
          }),
        )
      : fallbackProductCards;

  return (
    <section
      className={styles.productGridSection}
      aria-label="Explore products"
    >
      <div className={styles.contentWidth}>
        <div className={styles.productGrid}>
          {productCards.map((product, index) => (
            <ProductCard
              key={product.id ?? `${index}-${product.name}`}
              product={product}
              index={index}
              total={productCards.length}
              className={styles.gridCard}
              asSlide={false}
            />
          ))}
        </div>
        <Link href="/products" className={styles.exploreLink}>
          Explore
        </Link>
      </div>
    </section>
  );
}

export default function LandingStorySections() {
  return (
    <>
      <Suspense>
        <LandingProductCarousel section="accessories" />
      </Suspense>
      <WhatsNewBanner />
      <CategoryGrid />
    </>
  );
}
