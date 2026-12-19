import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import Footer from "@/components/landing/Footer/Footer";
import LoginOfferBar from "@/components/landing/LoginOfferBar/LoginOfferBar";
import Navbar from "@/components/landing/Navbar/Navbar";
import ProductCharacterBanner from "@/components/product/ProductCharacterBanner";
import ProductGallery from "@/components/product/ProductGallery";
import ProductInfo from "@/components/product/ProductInfo";
import ProductReviews from "@/components/product/ProductReviews";
import RelatedItems from "@/components/product/RelatedItems";
import {
  getProductById,
  getProductIdBySlug,
  getProductImages,
  isProductId,
  type StorefrontProduct,
} from "@/services/storefront-products";

const PREVIEW_SLUG = "preview-product";

const previewProduct: StorefrontProduct = {
  id: PREVIEW_SLUG,
  name: "Batman Action Figure",
  shortDescription: "Arkham City Collector Edition",
  description:
    "Highly detailed Batman collectible action figure featuring articulated joints, sculpted cape, and themed display base.",
  basePrice: 3500,
  finalPrice: 2500,
  availableStock: 10,
  rating: 4.5,
  productSize: "18 cm × 12 cm · PVC",
  brand: { name: "DC" },
  productCategories: [{ category: { name: "DC", slug: "dc" } }],
  images: [
    {
      displayUrl: "/images/pairs-Image/pair1.png",
      imageUrl: "/images/pairs-Image/pair1.png",
      originalUrl: "/images/pairs-Image/pair1.png",
    },
    {
      displayUrl: "/images/pairs-Image/pair2.png",
      imageUrl: "/images/pairs-Image/pair2.png",
      originalUrl: "/images/pairs-Image/pair2.png",
    },
    {
      displayUrl: "/images/pairs-Image/pair3.png",
      imageUrl: "/images/pairs-Image/pair3.png",
      originalUrl: "/images/pairs-Image/pair3.png",
    },
    {
      displayUrl: "/images/pairs-Image/pair4.png",
      imageUrl: "/images/pairs-Image/pair4.png",
      originalUrl: "/images/pairs-Image/pair4.png",
    },
  ],
};

function isDevPreview(reference: string) {
  return process.env.NODE_ENV !== "production" && reference === PREVIEW_SLUG;
}

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

async function loadProduct(reference: string) {
  if (isDevPreview(reference)) {
    return previewProduct;
  }

  if (!isProductId(reference)) {
    const product = await getProductIdBySlug(reference);
    if (!product) notFound();
    redirect(`/products/${product.id}`);
  }

  const product = await getProductById(reference);
  if (!product) notFound();
  return product;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const product = await loadProduct((await params).id);
  return {
    title: product.name,
    description: product.shortDescription || product.description || undefined,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const isPreview = isDevPreview(id);
  const product = await loadProduct(id);

  const isBatman =
    product.name?.toLowerCase().includes("batman") ||
    product.brand?.name?.toLowerCase().includes("batman") ||
    product.productCategories?.some(
      (pc) =>
        pc.category?.slug?.toLowerCase().includes("batman") ||
        pc.category?.name?.toLowerCase().includes("batman"),
    ) ||
    false;
  const categorySlug = product.productCategories?.[0]?.category?.slug;
  const productImages = getProductImages(product);
  const characterTitle =
    product.name.split(/\s+[-–—|]\s+/)[0]?.trim() || product.name;

  return (
    <div className="min-h-screen bg-[#10051b] flex flex-col font-sans text-white">
      <LoginOfferBar />
      <Navbar productPage />
      <ProductCharacterBanner
        title={characterTitle}
        image={productImages[0]}
        isBatman={isBatman}
        imageIsBlurred={product.adultcontent === false}
      />
      <main className="flex-1 w-full">
        {isPreview && (
          <div
            role="status"
            className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 pt-4"
          >
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-200">
              DEVELOPMENT PREVIEW – SAMPLE DATA (Cart, Wishlist, Related Items,
              and Review submissions require an active backend.)
            </div>
          </div>
        )}
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 xl:gap-12 items-start">
          <div className="lg:col-span-7 min-w-0">
            <ProductGallery
              key={product.id}
              productId={product.id}
              productName={product.name}
              images={productImages}
              imageIsBlurred={product.adultcontent === false}
            />
          </div>
          <div className="lg:col-span-5 min-w-0">
            <ProductInfo key={product.id} product={product} />
          </div>
        </div>

        <RelatedItems
          productId={product.id}
          {...(categorySlug ? { categorySlug } : {})}
        />

        <ProductReviews key={product.id} productId={product.id} />
      </main>
      <Footer compact showPaymentStrip />
    </div>
  );
}
