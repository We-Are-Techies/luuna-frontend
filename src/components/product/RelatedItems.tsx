import LandingProductCarousel from "@/components/landing/NewArrivals/LandingProductCarousel";

interface RelatedItemsProps {
  productId: string;
  categorySlug?: string;
}

export function RelatedItems({ productId, categorySlug }: RelatedItemsProps) {
  return (
    <div className="w-full flex flex-col">
      {/* RELATED ITEMS Carousel */}
      <LandingProductCarousel
        section="related"
        productId={productId}
        {...(categorySlug ? { categorySlug } : {})}
      />

      {/* ACCESSORIES Carousel */}
      <LandingProductCarousel section="accessories" />
    </div>
  );
}

export default RelatedItems;
