import Link from "next/link";

import styles from "./CartProductCard.module.css";

interface CartProductCardProps {
  name: string;
  oldPrice?: string | undefined;
  price: number;
  discountPercent?: number | undefined;
  image: string;
  href?: string | undefined;
}

export default function CartProductCard({
  name,
  oldPrice,
  price,
  discountPercent = 20,
  image,
  href,
}: CartProductCardProps) {
  const content = (
    <>
      <div className={styles.card}>
        {discountPercent > 0 && (
          <span className={styles.discount}>-{discountPercent}%</span>
        )}
        <img src={image} alt={name} className={styles.productImage} />
      </div>
      <div className={styles.details}>
        <p>{name}</p>
        <p>
          {oldPrice && <del>{oldPrice}</del>}
          <strong>₹{price}</strong>
        </p>
      </div>
    </>
  );

  return (
    <article className={styles.wrapper} data-cart-slider-card="true">
      {href ? (
        <Link href={href} className="block text-inherit no-underline">
          {content}
        </Link>
      ) : (
        content
      )}
    </article>
  );
}
