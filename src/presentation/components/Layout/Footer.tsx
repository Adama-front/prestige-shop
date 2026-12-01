import { ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";
import { useSiteSettings } from "@/presentation/providers/SiteSettingsProvider";

const exploreLinks = [
  { href: "/", label: "La boutique" },
  { href: "/#newArrivals", label: "Nouveautés" },
  { href: "/#promos", label: "Promotions" },
  { href: "/about", label: "À propos" },
];

const informationLinks = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/conditions", label: "Conditions générales" },
  { href: "/politique", label: "Confidentialité" },
];

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: Array<{ href: string; label: string }>;
}) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-6 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--ds-color-primary-soft)]">
        {title}
      </h2>
      <ul className="space-y-4">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-white/85 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const { storeName, supportEmail } = useSiteSettings();
  const wordmarkSize =
    storeName.length > 10
      ? "text-[clamp(2.75rem,6.5vw,6.5rem)]"
      : "text-[clamp(4.5rem,13vw,10rem)]";

  return (
    <footer className="bg-[var(--ds-color-primary)] text-[var(--ds-color-canvas)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-b border-white/20 py-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ds-color-primary-soft)] sm:flex-row sm:items-center sm:justify-between">
          <span>{storeName} · La boutique en ligne</span>
          <span className="inline-flex items-center gap-2">
            <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
            Bondoukou, Côte d’Ivoire
          </span>
        </div>

        <div className="grid gap-14 py-14 md:grid-cols-[minmax(0,1fr)_minmax(18rem,0.72fr)] md:gap-16 md:py-20">
          <div className="max-w-2xl">
            <Link
              href="/"
              aria-label={`${storeName}, accueil`}
              className={`inline-block max-w-full break-words ${wordmarkSize} font-extrabold leading-[0.88] tracking-[-0.075em] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white`}
            >
              {storeName.toLowerCase()}
              <span className="text-[var(--ds-color-primary-soft)]">.</span>
            </Link>
            <p className="mt-9 max-w-xl text-base leading-7 text-[var(--ds-color-primary-subtle)] sm:text-lg sm:leading-8">
              Une sélection soignée, un accompagnement direct et une livraison
              pensée pour votre quotidien.
            </p>
            <a
              href={`mailto:${supportEmail}`}
              className="mt-7 inline-flex border-b border-[var(--ds-color-primary-soft)]/70 pb-2 text-sm font-semibold text-white transition-colors hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {supportEmail}
              <ArrowUpRight aria-hidden="true" className="ml-2 h-4 w-4" />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 pt-1 sm:gap-12 md:pt-2">
            <FooterLinks title="Explorer" links={exploreLinks} />
            <FooterLinks title="Informations" links={informationLinks} />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/20 py-6 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--ds-color-primary-soft)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {storeName}. Tous droits réservés.
          </p>
          <p>Du commerce local, avec attention.</p>
        </div>
      </div>
    </footer>
  );
}
