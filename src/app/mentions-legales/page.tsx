import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteSettings } from "@/infrastructure/settings/publicSiteSettings";

export const metadata: Metadata = {
  title: "Mentions légales",
  description:
    "Identité de l’éditeur, coordonnées et informations légales de la boutique."
};

function LegalSection({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-line py-7 sm:py-8">
      <h2 className="text-lg font-semibold text-ink sm:text-xl">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-7 text-secondary sm:text-base">
        {children}
      </div>
    </section>
  );
}

export default async function LegalNoticesPage() {
  const settings = await getPublicSiteSettings().catch(() => null);
  const storeName = settings?.storeName ?? "PrestigeShop";
  const supportEmail = settings?.supportEmail ?? "contact@prestigeshop.ci";
  const supportPhone = settings?.supportPhone ?? "+225 07 00 00 00 00";

  return (
    <main className="bg-white pb-16 pt-28 text-ink sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-10 max-w-3xl sm:mb-14">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Informations de la boutique
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Mentions légales
          </h1>
          <p className="mt-4 text-base leading-7 text-secondary">
            Les informations concernant l’éditeur et l’utilisation de ce site
            sont présentées ci-dessous.
          </p>
          <p className="mt-4 border-l-2 border-primary bg-canvas px-4 py-3 text-sm leading-6 text-secondary">
            Certaines données administratives de l’exploitant et de l’hébergeur
            ne sont pas encore renseignées. Elles sont signalées comme telles
            pour être complétées avant la publication définitive de cette page.
          </p>
        </header>

        <div className="max-w-4xl">
          <LegalSection title="Éditeur du site">
            <p><strong className="font-semibold text-ink">Nom commercial :</strong> {storeName}</p>
            <p><strong className="font-semibold text-ink">Adresse de l’établissement :</strong> Zanzan, Bondoukou, Côte d’Ivoire. L’adresse complète reste à renseigner.</p>
            <p>
              <strong className="font-semibold text-ink">E-mail :</strong>{" "}
              <a className="font-medium text-primary-hover underline underline-offset-4" href={`mailto:${supportEmail}`}>
                {supportEmail}
              </a>
            </p>
            <p>
              <strong className="font-semibold text-ink">Téléphone :</strong>{" "}
              <a className="font-medium text-primary-hover underline underline-offset-4" href={`tel:${supportPhone.replace(/\s/g, "")}`}>
                {supportPhone}
              </a>
            </p>
            <p><strong className="font-semibold text-ink">Raison sociale, forme juridique et responsable de publication :</strong> à compléter par l’exploitant.</p>
            <p><strong className="font-semibold text-ink">RCCM, capital social et numéro d’identification fiscale :</strong> à renseigner lorsqu’ils sont applicables.</p>
          </LegalSection>

          <LegalSection title="Hébergement">
            <p>Le nom, l’adresse et les coordonnées de l’hébergeur du site restent à renseigner par l’exploitant.</p>
          </LegalSection>

          <LegalSection title="Propriété intellectuelle">
            <p>
              Les contenus de la boutique (textes, éléments graphiques,
              photographies, marques et logos) sont protégés par les règles
              applicables en matière de propriété intellectuelle. Toute
              reproduction ou réutilisation doit faire l’objet d’une
              autorisation préalable de son titulaire, sauf exception prévue
              par la loi.
            </p>
          </LegalSection>

          <LegalSection title="Données personnelles">
            <p>
              Les informations sur les données collectées, leur utilisation et
              les demandes relatives à vos données sont détaillées dans notre{" "}
              <Link className="font-medium text-primary-hover underline underline-offset-4" href="/politique">
                politique de confidentialité
              </Link>.
            </p>
          </LegalSection>

          <LegalSection title="Conditions de vente">
            <p>
              Les règles applicables aux commandes, paiements et livraisons
              sont présentées dans nos{" "}
              <Link className="font-medium text-primary-hover underline underline-offset-4" href="/conditions">
                conditions générales de vente
              </Link>.
            </p>
          </LegalSection>
        </div>
      </div>
    </main>
  );
}
