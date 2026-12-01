"use client";
import CardProductDetail from "@/presentation/components/Cards/CardProductDetail";
import { getById } from "@/application/catalog/productsSlice";
import { useAppDispatch, useAppSelector } from "@/application/store/hooks";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { scrollReveal } from "@/shared/motion/motionTokens";
import { ProductDetailSkeleton } from "@/presentation/components/ui/ProductDetailSkeleton";
import type { Product } from "@/domain/catalog/Product";

const Detail = ({ initialProduct }: { initialProduct?: Product }) => {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const prefersReducedMotion = useReducedMotion();
  const { selectedProduct, status, error } = useAppSelector(
    (state) => state.products
  );

  const router = useRouter();

  useEffect(() => {
    if (id) {
      dispatch(getById(parseInt(id as string, 10)));
    }
  }, [dispatch, id]);

  if (!initialProduct && status === "loading") return <ProductDetailSkeleton />;

  if (!initialProduct && status === "failed")
    return (
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center gap-y-3 px-4 text-lg sm:px-6 lg:px-8">
        <p>Erreur : {error}</p>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-primary text-ink duration-300 text-sm cursor-pointer rounded-md hover:bg-primary-soft transition-colors"
        >
          Retour
        </button>
      </div>
    );

  const product = initialProduct ?? selectedProduct;
  if (!product)
    return (
      <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 text-lg sm:px-6 lg:px-8">
        Produit introuvable
      </div>
    );

  return (
    <section className="bg-white text-black pt-24 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="w-full flex flex-col items-center justify-center gap-y-6">
          <div className="w-full flex items-start">
            <button
              onClick={() => router.back()}
              className="md:px-3 md:py-2 py-1.5 px-2 flex items-center gap-x-1 justify-center bg-primary text-ink duration-300 text-xs md:text-sm cursor-pointer rounded-md hover:bg-primary-soft transition-colors"
            >
              <svg
                className="md:w-6 md:h-6 w-5 h-5"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 12h14M5 12l4-4m-4 4 4 4"
                />
              </svg>
              <span>Retour</span>
            </button>
          </div>
          <div className="w-full pt-5">
            <motion.div {...scrollReveal("right", prefersReducedMotion)} className="w-full">
              <CardProductDetail product={product} />
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Detail;
