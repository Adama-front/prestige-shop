import type { Metadata } from "next";
import CheckoutPage from "@/presentation/features/checkout/CheckoutPage";

export const metadata: Metadata = { title: "Finaliser ma commande", robots: { index: false, follow: false } };

export default function CheckoutRoute() {
  return <CheckoutPage />;
}
