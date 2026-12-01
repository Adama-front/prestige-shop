"use client";

import { MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/presentation/providers/SiteSettingsProvider";

export default function WhatsAppContactButton() {
  const { supportPhone } = useSiteSettings();
  const phone = supportPhone.replace(/\D/g, "");
  if (phone.length < 8) return null;

  const message = encodeURIComponent(
    "Bonjour, je souhaiterais obtenir des informations sur vos produits.",
  );
  const href = `https://wa.me/${phone}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Une question ? Écrire sur WhatsApp"
      className="fixed bottom-4 right-4 z-40 inline-flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border-2 border-[var(--ds-color-primary-soft)] bg-[var(--ds-color-primary)] py-1.5 pl-1.5 pr-3 text-white shadow-[0_8px_22px_rgba(15,23,42,0.2)] transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--ds-color-primary-hover)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-primary-soft)] sm:bottom-5 sm:right-5 sm:gap-3 sm:py-2 sm:pl-2 sm:pr-4"
    >
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 sm:h-11 sm:w-11">
        <MessageCircle
          aria-hidden="true"
          className="h-5 w-5 sm:h-6 sm:w-6"
          strokeWidth={2}
        />
        <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-[var(--ds-color-primary)] bg-white" />
      </span>
      <span className="min-w-0 text-left leading-tight">
        <span className="block text-[10px] text-white/75 sm:text-xs">
          Une question ?
        </span>
        <span className="mt-0.5 block truncate text-xs font-semibold sm:text-sm">
          Écrire sur WhatsApp
        </span>
      </span>
    </a>
  );
}
