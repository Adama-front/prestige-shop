import type { Metadata } from "next";
import CartPage from "@/presentation/features/cart/CartPage";

export const metadata: Metadata = { title: "Mon panier", robots: { index: false, follow: false } };

export default function CartRoute() {
  return <CartPage />;
}
