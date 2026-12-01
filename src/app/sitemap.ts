import type { MetadataRoute } from "next";
import { prisma } from "@/infrastructure/database/prisma";

const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL
  ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : null;

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteOrigin) return [];
  const staticRoutes = ["", "/about", "/mentions-legales", "/conditions", "/politique"];
  const [products, settings] = await Promise.all([
    prisma.product.findMany({
      where: { isPublished: true, stock: { gt: 0 } },
      select: { id: true, updatedAt: true },
      orderBy: { updatedAt: "desc" }
    }),
    prisma.siteSetting.findUnique({ where: { id: 1 }, select: { updatedAt: true } })
  ]);

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteOrigin}${route}`,
      ...(settings?.updatedAt ? { lastModified: settings.updatedAt } : {}),
      changeFrequency: route === "" ? "daily" as const : "monthly" as const,
      priority: route === "" ? 1 : 0.5
    })),
    ...products.map((product) => ({
      url: `${siteOrigin}/products/${product.id}`,
      lastModified: product.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7
    }))
  ];
}
