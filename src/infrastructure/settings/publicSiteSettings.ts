import { unstable_cache } from "next/cache";
import { prisma } from "@/infrastructure/database/prisma";

export const getPublicSiteSettings = unstable_cache(
  async () => prisma.siteSetting.findUnique({
    where: { id: 1 },
    select: {
      storeName: true,
      supportEmail: true,
      supportPhone: true,
      defaultShippingCostXof: true,
      maintenanceMode: true,
      maintenanceMessage: true
    }
  }),
  ["public-site-settings-v1"],
  { revalidate: 3600, tags: ["public-site-settings"] }
);
