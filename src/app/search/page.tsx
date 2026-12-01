import type { Metadata } from "next";
import SearchPage from "@/presentation/features/catalog/SearchPage";

export const metadata: Metadata = { title: "Recherche", robots: { index: false, follow: false } };

export default function SearchRoute() {
  return <SearchPage />;
}
