import ScrollToTop from "@/presentation/components/ScrollToTop";
import SiteChrome from "@/presentation/components/Layout/SiteChrome";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/presentation/providers/StoreProvider";
import { getPublicSiteSettings } from "@/infrastructure/settings/publicSiteSettings";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
  : process.env.VERCEL_URL
    ? new URL(`https://${process.env.VERCEL_URL}`)
    : undefined;

export async function generateMetadata(): Promise<Metadata> {
  let storeName = "PrestigeShop";
  try {
    const settings = await getPublicSiteSettings();
    if (settings?.storeName) storeName = settings.storeName;
  } catch {
    // Keep the storefront renderable when the settings database is unavailable.
  }

  return {
    metadataBase: siteUrl,
    title: { default: storeName, template: `%s | ${storeName}` },
    description: `${storeName} : découvrez une sélection de produits, les nouveautés et les promotions de la boutique en ligne.`,
    openGraph: {
      type: "website",
      locale: "fr_CI",
      siteName: storeName,
      title: storeName,
      description: `Découvrez les produits, nouveautés et promotions de ${storeName}.`,
    },
    twitter: { card: "summary_large_image" },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={plusJakartaSans.variable}>
      <body className="antialiased">
        <StoreProvider>
          <SiteChrome>{children}</SiteChrome>
          <ScrollToTop />
        </StoreProvider>
      </body>
    </html>
  );
}
