"use client";

import { fetchProducts } from "@/application/catalog/productsSlice";
import { selectNewArrivals } from "@/application/catalog/selectors";
import { useAppDispatch, useAppSelector } from "@/application/store/hooks";
import CardProduct from "@/presentation/components/Cards/CardProduct";
import { ProductSkeleton } from "@/presentation/components/ui/ProductSkeleton";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { scrollReveal } from "@/shared/motion/motionTokens";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function NewArrivals() {
  const dispatch = useAppDispatch();
  const prefersReducedMotion = useReducedMotion();
  const products = useAppSelector(selectNewArrivals);
  const { status, error, items } = useAppSelector((state) => state.products);
  const isLoading =
    items.length === 0 && (status === "idle" || status === "loading");
  const sliderRef = useRef<HTMLDivElement>(null);

  const moveSlider = (direction: -1 | 1) => {
    const slider = sliderRef.current;
    if (!slider) return;
    const firstSlide = slider.firstElementChild;
    const slideWidth =
      firstSlide?.getBoundingClientRect().width ?? slider.clientWidth;
    const gap = Number.parseFloat(getComputedStyle(slider).columnGap) || 0;
    slider.scrollBy({
      left: direction * (slideWidth + gap),
      behavior: prefersReducedMotion ? "instant" : "smooth",
    });
  };

  useEffect(() => {
    if (status === "idle") void dispatch(fetchProducts());
  }, [dispatch, status]);

  return (
    <section
      className="scroll-mt-20 bg-white py-16 text-ink sm:py-20"
      id="newArrivals"
      aria-busy={isLoading}
      aria-labelledby="new-arrivals-title"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-hover">
              Fraîchement sélectionné
            </p>
            <motion.h2
              {...scrollReveal("up", prefersReducedMotion)}
              id="new-arrivals-title"
              className="mt-2 text-3xl font-bold tracking-[-0.045em] sm:text-4xl"
            >
              Nouveautés
            </motion.h2>
          </div>
          <div className="flex items-end justify-between gap-4 sm:max-w-[520px]">
            <p className="max-w-md text-sm leading-6 text-muted">
              Ici apparaissent uniquement les produits que la boutique a marqués
              comme nouveautés.
            </p>
            {products.length > 5 && (
              <div
                className="flex shrink-0 gap-2"
                aria-label="Commandes du slider nouveautés"
              >
                <button
                  type="button"
                  onClick={() => moveSlider(-1)}
                  aria-label="Afficher les nouveautés précédentes"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center border border-line-strong text-body transition-colors hover:border-primary hover:text-primary-hover"
                >
                  <ChevronLeft aria-hidden="true" size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => moveSlider(1)}
                  aria-label="Afficher les nouveautés suivantes"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center border border-line-strong text-body transition-colors hover:border-primary hover:text-primary-hover"
                >
                  <ChevronRight aria-hidden="true" size={18} />
                </button>
              </div>
            )}
          </div>
        </div>

        {isLoading ? (
          <div
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5"
            role="status"
            aria-label="Chargement des nouveautés"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        ) : status === "failed" && items.length === 0 ? (
          <div
            className="border border-red-200 bg-red-50 p-5 text-sm text-red-700"
            role="alert"
          >
            <p>{error || "Impossible de charger les nouveautés."}</p>
            <button
              type="button"
              onClick={() => void dispatch(fetchProducts())}
              className="mt-3 font-semibold underline"
            >
              Réessayer
            </button>
          </div>
        ) : products.length > 0 ? (
          <div
            ref={sliderRef}
            className="new-arrival-slider"
            role="region"
            aria-label="Slider des nouveautés"
            tabIndex={0}
          >
            {products.map((product) => (
              <div key={product.id}>
                <CardProduct product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-start gap-4 border border-dashed border-line-strong bg-canvas p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h3 className="text-lg font-bold">
                La prochaine sélection se prépare.
              </h3>
              <p className="mt-1 max-w-xl text-sm leading-6 text-muted">
                Les produits apparaîtront ici dès qu&apos;ils seront marqués
                comme nouveautés dans la boutique.
              </p>
            </div>
            <Link
              href="#products"
              className="inline-flex min-h-11 shrink-0 items-center bg-[#0F172A] px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Parcourir la boutique{" "}
              <span className="ml-3" aria-hidden="true">
                ↘
              </span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
