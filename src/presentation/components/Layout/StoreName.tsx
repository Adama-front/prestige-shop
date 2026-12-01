"use client";

import { useSiteSettings } from "@/presentation/providers/SiteSettingsProvider";

export default function StoreName() {
  const { storeName } = useSiteSettings();
  return <>{storeName}</>;
}
