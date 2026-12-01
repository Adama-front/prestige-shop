import type { MetadataRoute } from "next";

const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL
  ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : undefined;

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin/", "/api/", "/profile", "/cart", "/checkout", "/auth/", "/register", "/search"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: "OAI-SearchBot", allow: "/", disallow }
    ],
    ...(siteOrigin ? { sitemap: `${siteOrigin}/sitemap.xml`, host: siteOrigin } : {})
  };
}
