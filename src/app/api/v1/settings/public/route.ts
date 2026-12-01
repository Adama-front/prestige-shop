import { NextResponse } from "next/server";
import { getPublicSiteSettings } from "@/infrastructure/settings/publicSiteSettings";

export const runtime = "nodejs";

export async function GET() {
  try {
    const settings = await getPublicSiteSettings();

    return NextResponse.json({
      data: settings ?? {
        storeName: "PrestigeShop",
        supportEmail: "contact@prestigeshop.ci",
        supportPhone: "+225 07 00 00 00 00",
        defaultShippingCostXof: 2000,
        maintenanceMode: false,
        maintenanceMessage:
          "Notre boutique est actuellement en maintenance. Nous revenons très vite !"
      }
    });
  } catch {
    return NextResponse.json({
      data: {
        storeName: "PrestigeShop",
        supportEmail: "contact@prestigeshop.ci",
        supportPhone: "+225 07 00 00 00 00",
        defaultShippingCostXof: 2000,
        maintenanceMode: false,
        maintenanceMessage: ""
      }
    });
  }
}
