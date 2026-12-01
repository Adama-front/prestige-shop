import Image from "next/image";
import Link from "next/link";
import ListProducts from "@/presentation/components/ListProducts";
import NewArrivals from "@/presentation/components/Decouvrir/NewArrivals/NewArrivals";
import StoreName from "@/presentation/components/Layout/StoreName";

const purchaseSteps = [
  {
    number: "01",
    title: "Vous commandez",
    detail: "Choisissez vos articles et indiquez votre adresse de livraison.",
  },
  {
    number: "02",
    title: "Nous validons",
    detail:
      "La responsable vérifie la disponibilité et confirme votre commande.",
  },
  {
    number: "03",
    title: "Vous réglez",
    detail:
      "Après validation, payez par Mobile Money et transmettez la référence.",
  },
  {
    number: "04",
    title: "Nous livrons",
    detail:
      "Après vérification du paiement, la commande est préparée puis expédiée.",
  },
];

export default function HomePage() {
  return (
    <div className="overflow-hidden bg-white">
      <section aria-labelledby="home-title" className="bg-primary-subtle pt-16">
        <div className="mx-auto max-w-7xl grid min-h-[640px] items-center gap-8 py-10 sm:py-10 lg:min-h-[min(780px,calc(100svh-4rem))] lg:grid-cols-[0.92fr_1.08fr] lg:gap-12 lg:py-14 px-4 sm:px-6 lg:px-8">
          <div className="relative z-10 max-w-2xl py-8 lg:py-12">
            <p className="mb-7 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-primary-hover">
              <span className="h-2.5 w-2.5 bg-primary" />
              <StoreName /> <span className="text-placeholder">/</span> La
              vitrine
            </p>
            <h1
              id="home-title"
              className="max-w-[13ch] text-5xl font-extrabold leading-[0.98] tracking-[-0.065em] text-ink sm:text-6xl lg:text-[5.4rem]"
            >
              Le style se choisit{" "}
              <span className="text-primary">avec soin.</span>
            </h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-secondary sm:text-lg">
              Des pièces pour le quotidien, les beaux moments et tout ce qui
              mérite un peu plus d&apos;attention.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="#products"
                className="inline-flex min-h-12 items-center justify-center bg-primary px-6 text-sm font-bold text-white transition-colors hover:bg-primary-hover"
              >
                Explorer la boutique{" "}
                <span className="ml-3" aria-hidden="true">
                  ↘
                </span>
              </Link>
              <Link
                href="#newArrivals"
                className="inline-flex min-h-12 items-center justify-center border border-line-strong px-6 text-sm font-semibold text-ink transition-colors hover:border-primary hover:bg-white/70"
              >
                Voir les nouveautés
              </Link>
            </div>
            <div className="mt-12 flex items-center gap-4 border-t border-line-strong pt-5 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              <span className="text-ink">Choix réfléchi</span>
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-primary"
              />
              <span>Paiement après validation</span>
            </div>
          </div>

          <div className="relative mx-auto h-[390px] w-full max-w-[720px] sm:h-[520px] lg:h-[min(690px,calc(100svh-8rem))]">
            <div className="absolute inset-0 overflow-hidden rounded-t-[48%] rounded-b-[1.25rem] bg-primary-subtle">
              <Image
                src="/images/hero/hero_1.jpg"
                alt="Sac à main porté pour une sortie en journée"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 54vw"
                className="object-cover object-center"
              />
            </div>
            <div className="absolute left-0 top-1/2 max-w-[245px] -translate-y-1/2 bg-white p-4 shadow-xl sm:-left-8 sm:max-w-[280px] sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                Le parcours Prestige
              </p>
              <p className="mt-2 text-sm font-semibold leading-5 text-ink sm:text-base">
                Vous réglez seulement après la validation de votre commande.
              </p>
            </div>
            <div className="absolute bottom-5 right-4 flex items-center gap-3 bg-[#0F172A] px-4 py-3 text-white sm:bottom-8 sm:right-8">
              <span className="text-2xl font-black leading-none text-primary-bright">
                P.
              </span>
              <span className="text-[10px] font-semibold uppercase leading-4 tracking-[0.16em]">
                Une sélection
                <br />à découvrir
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="purchase-steps-title"
        className="bg-[#0F172A] text-white"
        id="parcours-commande"
      >
        <div className="mx-auto max-w-7xl py-14 lg:py-16 px-4 sm:px-6 lg:px-8">
          <div className="mb-9 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-bright">
                Simple et transparent
              </p>
              <h2
                id="purchase-steps-title"
                className="mt-3 max-w-xl text-3xl font-bold leading-tight tracking-[-0.04em] sm:text-4xl"
              >
                Votre commande, étape par étape.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-slate-300">
              Pas de paiement avant que la responsable ait confirmé la
              disponibilité de vos articles.
            </p>
          </div>
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {purchaseSteps.map((step) => (
              <li
                key={step.number}
                className="border border-white/15 bg-white/[0.04] p-5 sm:p-6"
              >
                <span className="font-mono text-xs text-primary-bright">
                  {step.number}
                </span>
                <h3 className="mt-4 text-lg font-bold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-[28ch] text-sm leading-6 text-slate-300">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <NewArrivals />
      <ListProducts />
    </div>
  );
}
