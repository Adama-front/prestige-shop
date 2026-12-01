"use client";

import { useAppSelector } from "@/application/store/hooks";
import { LogIn, Search, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useSiteSettings } from "@/presentation/providers/SiteSettingsProvider";

export default function Header() {
  const router = useRouter();
  const { storeName } = useSiteSettings();
  const [searchQuery, setSearchQuery] = useState("");
  const { items } = useAppSelector((state) => state.cart);
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : "?";

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchQuery.trim();
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
  };

  return (
    <header className="fixed inset-x-0 top-0 z-[9000] border-b border-line bg-[#F8FAFC] shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,40rem)_minmax(0,1fr)] md:gap-6">
          <Link
            href="/"
            aria-label={`${storeName}, accueil`}
            className="flex items-center gap-2 md:justify-self-start"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-ink md:h-9 md:w-9">
              <svg
                aria-hidden="true"
                className="h-5 w-5 md:h-6 md:w-6"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M14 7h-4v3a1 1 0 0 1-2 0V7H6a1 1 0 0 0-.997.923l-.917 11.924A2 2 0 0 0 6.08 22h11.84a2 2 0 0 0 1.994-2.153l-.917-11.924A1 1 0 0 0 18 7h-2v3a1 1 0 0 1-2 0V7Zm-2-3a2 2 0 0 0-2 2v1H8V6a4 4 0 0 1 8 0v1h-2V6a2 2 0 0 0-2-2Z"
                />
              </svg>
            </span>
            <span className="hidden text-lg font-bold tracking-tight text-ink sm:inline md:text-xl">
              {storeName}
            </span>
          </Link>

          <form
            onSubmit={handleSearch}
            role="search"
            className="relative w-full min-w-0 justify-self-center"
          >
            <label htmlFor="site-product-search" className="sr-only">
              Rechercher un produit
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <input
              id="site-product-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Rechercher un produit…"
              autoComplete="off"
              className="h-10 w-full border border-line-strong bg-white pl-10 pr-12 text-sm text-ink outline-none transition placeholder:text-placeholder focus:border-primary focus:ring-2 focus:ring-primary/15 md:h-11"
            />
            <button
              type="submit"
              aria-label="Lancer la recherche"
              className="absolute right-1 top-1 flex h-8 w-9 items-center justify-center bg-primary text-white transition-colors hover:bg-primary-hover md:top-1.5"
            >
              <Search aria-hidden="true" className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center justify-self-end gap-1 sm:gap-2">
            <Link
              href="/cart"
              aria-label={
                cartCount
                  ? `Panier, ${cartCount} article${cartCount > 1 ? "s" : ""}`
                  : "Panier"
              }
              className="relative flex h-10 w-10 items-center justify-center text-body rounded-lg transition-colors hover:bg-line"
            >
              <ShoppingCart aria-hidden="true" className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center bg-primary px-1 text-[10px] rounded-full font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated && user ? (
              <Link
                href="/profile"
                aria-label={`Profil de ${user.username}`}
                className="flex h-10 items-center gap-2 px-1.5 transition-colors hover:bg-line sm:px-2"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F172A] text-xs font-bold text-white">
                  {initials}
                </span>
                <span className="hidden text-sm font-semibold text-body sm:inline">
                  Profil
                </span>
              </Link>
            ) : (
              <Link
                href="/auth/login"
                aria-label="Se connecter"
                className="flex h-10 w-10 items-center justify-center text-body transition-colors hover:bg-line"
              >
                <LogIn aria-hidden="true" className="h-5 w-5" />
                <span className="sr-only">Connexion</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
