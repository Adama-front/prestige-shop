"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { setDefaultShippingCost } from "@/application/cart/cartSlice";
import { useAppDispatch } from "@/application/store/hooks";

export type PublicSiteSettings = {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  defaultShippingCostXof: number;
};

const defaults: PublicSiteSettings = {
  storeName: "PrestigeShop",
  supportEmail: "contact@prestigeshop.ci",
  supportPhone: "+225 07 00 00 00 00",
  defaultShippingCostXof: 2000
};

const SiteSettingsContext = createContext<PublicSiteSettings>(defaults);

export const useSiteSettings = () => useContext(SiteSettingsContext);

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const [settings, setSettings] = useState(defaults);

  useEffect(() => {
    let controller = new AbortController();
    const loadSettings = () => {
      controller.abort();
      controller = new AbortController();
      fetch("/api/v1/settings/public", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const payload = await response.json();
        const data = payload?.data;
        if (!data || typeof data !== "object") return;
        const next = {
          storeName: typeof data.storeName === "string" ? data.storeName : defaults.storeName,
          supportEmail: typeof data.supportEmail === "string" ? data.supportEmail : defaults.supportEmail,
          supportPhone: typeof data.supportPhone === "string" ? data.supportPhone : defaults.supportPhone,
          defaultShippingCostXof: Number.isSafeInteger(data.defaultShippingCostXof) && data.defaultShippingCostXof >= 0
            ? data.defaultShippingCostXof
            : defaults.defaultShippingCostXof
        };
        setSettings(next);
        dispatch(setDefaultShippingCost(next.defaultShippingCostXof));
      })
      .catch(() => undefined);
    };
    loadSettings();
    window.addEventListener("prestige:site-settings-updated", loadSettings);
    return () => {
      controller.abort();
      window.removeEventListener("prestige:site-settings-updated", loadSettings);
    };
  }, [dispatch]);

  return (
    <SiteSettingsContext.Provider value={settings}>
      {children}
    </SiteSettingsContext.Provider>
  );
}
