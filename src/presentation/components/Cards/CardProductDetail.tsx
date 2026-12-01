"use client";

import { addToCart } from "@/application/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/application/store/hooks";
import type { Product } from "@/domain/catalog/Product";
import { formatXof } from "@/shared/utils/formatXof";
import Alert from "@/presentation/components/ui/Alert";
import CardProduct from "@/presentation/components/Cards/CardProduct";
import {
  Heart,
  ImageOff,
  Minus,
  PackageCheck,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function CardProductDetail({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((state) => state.products);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [imageUnavailable, setImageUnavailable] = useState(false);
  const [alert, setAlert] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const galleryImages =
    product.images && product.images.length > 0
      ? product.images.slice(0, 3)
      : [product.image];
  const activeImage = galleryImages[activeImageIndex] ?? product.image;
  const relatedProducts = items
    .filter(
      (item) => item.id !== product.id && item.category === product.category,
    )
    .slice(0, 4);
  const stock = product.stock ?? 0;

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        id: product.id.toString(),
        name: product.title,
        price: product.price,
        quantity,
        image: product.image,
      }),
    );
    setAlert({
      message: `${product.title} a été ajouté au panier`,
      type: "success",
    });
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.title,
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setAlert({ message: "Lien du produit copié", type: "success" });
      }
    } catch {
      setAlert({
        message: "Impossible de partager ce produit pour le moment",
        type: "error",
      });
    }
  };

  return (
    <>
      {alert && (
        <Alert
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="space-y-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] lg:gap-14">
          <div className="space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden bg-canvas sm:aspect-[5/4] lg:aspect-[4/5]">
              {imageUnavailable ? (
                <div className="flex h-full items-center justify-center text-placeholder">
                  <ImageOff aria-hidden="true" size={40} strokeWidth={1.3} />
                </div>
              ) : (
                <Image
                  key={activeImage}
                  src={activeImage}
                  alt={`${product.title}, vue ${activeImageIndex + 1}`}
                  fill
                  unoptimized
                  priority
                  sizes="(max-width: 1024px) 100vw, 52vw"
                  onError={() => setImageUnavailable(true)}
                  className="object-contain p-6 sm:p-10"
                />
              )}

              {(product.isNew || (product.discount ?? 0) > 0) && (
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  {product.isNew && (
                    <span className="bg-[#0F172A] px-3 py-1 text-xs font-semibold text-white">
                      Nouveauté
                    </span>
                  )}
                  {(product.discount ?? 0) > 0 && (
                    <span className="bg-warning-ink px-3 py-1 text-xs font-semibold text-white">
                      -{product.discount}%
                    </span>
                  )}
                </div>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div
                className="grid grid-cols-3 gap-3"
                aria-label="Galerie produit"
              >
                {galleryImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    aria-label={`Afficher la vue ${index + 1}`}
                    aria-pressed={activeImageIndex === index}
                    onClick={() => {
                      setActiveImageIndex(index);
                      setImageUnavailable(false);
                    }}
                    className={`relative aspect-[4/3] cursor-pointer overflow-hidden border bg-canvas transition-colors ${
                      activeImageIndex === index
                        ? "border-primary"
                        : "border-line hover:border-placeholder"
                    }`}
                  >
                    <Image
                      src={image}
                      alt=""
                      fill
                      unoptimized
                      sizes="25vw"
                      className="object-contain p-2"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col items-start lg:sticky lg:top-24 lg:self-start">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              {product.category}
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="text-2xl font-bold text-primary-hover sm:text-3xl">
                {formatXof(product.price)}
              </p>
              {product.originalPrice &&
                product.originalPrice > product.price && (
                  <p className="text-base text-muted line-through">
                    {formatXof(product.originalPrice)}
                  </p>
                )}
            </div>
            {(product.discount ?? 0) > 0 && (
              <p className="mt-1 text-sm font-medium text-primary-hover">
                Vous économisez{" "}
                {formatXof(
                  (product.originalPrice ?? product.price) - product.price,
                )}
              </p>
            )}

            <div className="mt-7 h-px w-full bg-line" />
            <p className="mt-6 whitespace-pre-line text-[15px] leading-7 text-secondary">
              {product.description}
            </p>

            <div className="mt-6 flex items-center gap-2 text-sm">
              <span
                className={`h-2.5 w-2.5 ${stock > 0 ? "bg-primary" : "bg-rose-500"}`}
              />
              <span className={stock > 0 ? "text-body" : "text-rose-700"}>
                {stock > 0
                  ? `${stock} article${stock > 1 ? "s" : ""} disponible${stock > 1 ? "s" : ""}`
                  : "Indisponible"}
              </span>
            </div>

            <div className="mt-7 flex w-full flex-wrap items-center gap-3">
              <div className="flex h-12 items-center border border-line-strong rounded-lg">
                <button
                  type="button"
                  aria-label="Retirer un article"
                  disabled={quantity <= 1}
                  onClick={() =>
                    setQuantity((current) => Math.max(1, current - 1))
                  }
                  className="flex h-full w-11 cursor-pointer items-center justify-center text-body hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus aria-hidden="true" size={16} />
                </button>
                <span
                  className="w-9 text-center text-sm font-semibold"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Ajouter un article"
                  disabled={quantity >= stock}
                  onClick={() =>
                    setQuantity((current) => Math.min(stock, current + 1))
                  }
                  className="flex h-full w-11 cursor-pointer items-center justify-center text-body hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus aria-hidden="true" size={16} />
                </button>
              </div>
              <button
                type="button"
                disabled={stock <= 0}
                onClick={handleAddToCart}
                className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 bg-primary px-5 text-sm font-bold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-placeholder sm:flex-none sm:px-8"
              >
                <ShoppingBag aria-hidden="true" size={18} />
                Ajouter au panier
              </button>
              <button
                type="button"
                onClick={() => setIsFavorite((current) => !current)}
                aria-label={
                  isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"
                }
                aria-pressed={isFavorite}
                className="flex h-12 w-12 cursor-pointer items-center justify-center border border-line-strong text-body transition-colors hover:border-ink"
              >
                <Heart
                  aria-hidden="true"
                  size={19}
                  className={isFavorite ? "fill-rose-500 text-rose-500" : ""}
                />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Partager ce produit"
                className="flex h-12 w-12 cursor-pointer items-center justify-center border border-line-strong text-body transition-colors hover:border-ink"
              >
                <Share2 aria-hidden="true" size={19} />
              </button>
            </div>

            <div className="mt-8 grid w-full gap-4 border-y border-line py-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <PackageCheck
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-primary-hover"
                />
                <p className="text-sm leading-5 text-secondary">
                  Votre commande est préparée après validation du paiement.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-primary-hover"
                />
                <p className="text-sm leading-5 text-secondary">
                  Paiement Mobile Money après confirmation de la commande.
                </p>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section
            aria-labelledby="related-products-title"
            className="border-t border-line pt-10"
          >
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                  À découvrir également
                </p>
                <h2
                  id="related-products-title"
                  className="mt-2 text-2xl font-bold tracking-tight text-ink"
                >
                  Dans le même univers
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {relatedProducts.map((relatedProduct) => (
                <CardProduct key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
