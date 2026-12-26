"use client";

import Image from "next/image";
import Link from "next/link";

import {
  type ArrivalProduct,
  ProductCarousel,
} from "@/components/landing/NewArrivals/NewArrivals";

import styles from "./page.module.css";

const brandSections = [
  {
    id: 1,
    heading: "Discover Our Collection",
    description:
      "Explore the Lunna collection, where timeless elegance meets modern design. Discover carefully selected products crafted to bring beauty and quality into your everyday life.",
    image: "/images/hero-1.jpg",
    products: [
      { name: "Signature Collection", image: "/images/pairs-Image/pair1.png" },
      { name: "Premium Collection", image: "/images/pairs-Image/pair2.png" },
      { name: "Classic Collection", image: "/images/pairs-Image/pair3.png" },
      { name: "Luxury Collection", image: "/images/pairs-Image/pair4.png" },
      { name: "New Arrivals", image: "/images/hero-3.jpg" },
    ],
  },
  {
    id: 2,
    heading: "Explore Our Brands",
    description:
      "Experience a world of creativity and sophistication. Our exclusive brands combine thoughtful craftsmanship, exceptional quality and distinctive style.",
    image: "/images/hero-2.jpg",
    products: [
      { name: "Lovely Pair One", image: "/images/pairs-Image/pair1.png" },
      { name: "Lovely Pair Two", image: "/images/pairs-Image/pair2.png" },
      { name: "Lovely Pair Three", image: "/images/pairs-Image/pair3.png" },
      { name: "Lovely Pair Four", image: "/images/pairs-Image/pair4.png" },
      { name: "More to Love", image: "/images/hero-3.jpg" },
    ],
  },
];

export default function Home() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerLine}></div>
        <Link href="/" className={styles.logo} aria-label="Luuna home">
          <Image
            src="/images/luuna.png"
            alt="Luuna"
            width={2122}
            height={741}
            priority
          />
        </Link>
        <div className={styles.headerLine}></div>
      </header>

      {brandSections.map((brand) => (
        <section className={styles.brandSection} key={brand.id}>
          <h1>{brand.heading}</h1>

          <div
            className={`${styles.brandContent} ${
              brand.id === 2 ? styles.reverse : ""
            }`}
          >
            <div className={styles.brandImage}>
              <Image
                src={brand.image}
                alt={brand.heading}
                fill
                sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 46vw"
                priority={brand.id === 1}
              />
            </div>

            <div className={styles.brandText}>
              <span className={styles.eyebrow}>
                LUNNA COLLECTION 0{brand.id}
              </span>
              <h2>{brand.heading}</h2>
              <p>{brand.description}</p>
              <a
                href={`#og-products-${brand.id}`}
                className={styles.exploreLink}
              >
                Explore More <span>↗</span>
              </a>
            </div>
          </div>

          <div className={styles.productSection}>
            <ProductCarousel
              id={`og-products-${brand.id}`}
              title="OUR PRODUCTS"
              products={brand.products.map(
                (product, index): ArrivalProduct => ({
                  id: `og-${brand.id}-${index}`,
                  name: product.name,
                  description: "",
                  price: "",
                  image: product.image,
                }),
              )}
            />
          </div>
        </section>
      ))}

      <footer className={styles.footer}>
        <p>© 2026 Lunna. All rights reserved.</p>
      </footer>
    </main>
  );
}
