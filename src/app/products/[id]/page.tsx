import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import type { Product } from "@/domain/catalog/Product";
import ProductDetails from "@/presentation/features/catalog/ProductDetails";
import { prismaProductRepository } from "@/infrastructure/catalog/PrismaProductRepository";

type Props = { params: Promise<{ id: string }> };

const origin = process.env.NEXT_PUBLIC_SITE_URL
  ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "";

const getProduct = cache(async (id: string) => {
  if (!/^\d+$/.test(id)) return null;
  return prismaProductRepository.getById(Number(id));
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "Produit introuvable", robots: { index: false, follow: false } };

  const price = Math.round(product.priceXof * (100 - (product.discountPercent ?? 0)) / 100);
  return {
    title: product.title,
    description: product.description.slice(0, 160),
    alternates: origin ? { canonical: `${origin}/products/${product.id}` } : undefined,
    openGraph: {
      type: "website",
      title: product.title,
      description: product.description.slice(0, 160),
      images: [{ url: product.imageUrl, alt: product.title }]
    },
    twitter: { card: "summary_large_image", images: [product.imageUrl] },
    other: { "product:price:amount": String(price), "product:price:currency": "XOF" }
  };
}

export default async function ProductRoute({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  const price = Math.round(
    product.priceXof * (100 - (product.discountPercent ?? 0)) / 100
  );
  const structuredData = product && price !== null
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.title,
        description: product.description,
        image: product.images,
        sku: String(product.id),
        category: product.category.name,
        offers: {
          "@type": "Offer",
          url: `${origin}/products/${product.id}`,
          priceCurrency: "XOF",
          price,
          availability: product.stock > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition"
        }
      }
    : null;

  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c")
          }}
        />
      )}
      <ProductDetails
        initialProduct={{
          id: product.id,
          title: product.title,
          description: product.description,
          category: product.category.name,
          image: product.imageUrl,
          images: product.images,
          price,
          originalPrice: product.discountPercent ? product.priceXof : undefined,
          stock: product.stock,
          discount: product.discountPercent ?? undefined,
          isNew: product.isNew,
          createdAt: product.createdAt,
          rating: { rate: null, count: 0 }
        } satisfies Product}
      />
    </>
  );
}
