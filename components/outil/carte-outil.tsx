//components/outil/carte-outil.tsx

import Link from "next/link";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import CoeurFavori from "@/components/outil/coeur-favori";
import BoutonVote from "@/components/vote/bouton-vote";
import BadgeNote from "@/components/avis/badge-note";

/* ===================================================================== */
/*  TYPE — tolérant : accepte les données de lib/queries ET de /outils   */
/* ===================================================================== */

export type OutilCarte = {
  id?: string;
  nom: string;
  slug: string;
  logo: string | null;
  description: string;
  tarif: string | null;
  gratuit: boolean;
  openSource: boolean;
  type: string;
  nouveau?: boolean;
  verifieLe?: Date | string | null;
};

/* ===================================================================== */
/*  CARTE OUTIL                                                          */
/* ===================================================================== */

function CarteOutilView({ outil }: { outil: OutilCarte }) {
  // Sécurité : si la page n'a pas passé le bon objet, on n'affiche rien
  // (au lieu de faire planter toute la page)
  if (!outil || !outil.slug) return null;

  // Date du dernier contrôle éditorial (tarif + lien), formatée en français.
  // « short » → 12/10/2026 ; la date complète reste dans l'infobulle.
  const verifie = outil.verifieLe
    ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "short" }).format(new Date(outil.verifieLe))
    : null;

  return (
    // Lot 102 — min-w-0 sur la RACINE de la carte : sans lui, la carte est
    // un item de grille à min-width:auto et son contenu nowrap (tarif
    // « Freemium — Pro à 12 €/mois »…) pousse la piste de grille au-delà
    // du viewport → les cartes « débordent » de l'écran sur mobile.
    <div className="group relative flex h-full min-w-0 flex-col rounded-carte border border-bordure bg-white p-5 shadow-carte transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
        <BoutonVote slug={outil.slug} compact />
        <CoeurFavori slug={outil.slug} />
      </div>

      {/* min-w-0 ici aussi : le lien est l'item flex de la carte, la
          largeur minimale doit rester compressible à chaque étage. */}
      <Link href={`/outil/${outil.slug}`} className="flex h-full min-w-0 flex-col">
        <div className="mb-3 flex items-center gap-3 pr-16">
          {outil.logo ? (
            <img
              src={outil.logo}
              alt=""
              className="h-11 w-11 shrink-0 rounded-lg border border-bordure object-contain p-1"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gris font-titre text-lg font-bold text-encre">
              {outil.nom.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              {outil.type === "AGENT" && (
                <span className="rounded-[7px]  not-italic bg-bleu/10 px-2 py-0.5 text-xs font-medium text-bleu">
                  Agent
                </span>
              )}
              {outil.gratuit && (
                <span className="rounded-[7px]  not-italic bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                  Gratuit
                </span>
              )}
              {outil.openSource && (
                <span className="rounded-[7px]  not-italic bg-gris px-2 py-0.5 text-xs font-medium text-encre">
                  Open source
                </span>
              )}
              {outil.nouveau && (
                <span className="rounded-[7px]  not-italic bg-sky-500 px-2 py-0.5 text-xs font-semibold text-white">
                  Nouveau
                </span>
              )}
              {verifie && (
                <span
                  title={`Fiche vérifiée le ${verifie}`}
                  className="inline-flex items-center gap-1 rounded-[7px]  not-italic bg-sky-500/10 px-2 py-0.5 text-xs font-medium text-sky-500"
                >
                  <BadgeCheck className="size-3" aria-hidden />
                  {/* Lot 102 — mobile : icône + date seulement, pour que le
                      badge tienne dans la carte sans passer sous les boutons
                      vote/favori ; sm et plus : libellé complet. Le libellé
                      reste disponible via l'infobulle (title) et la fiche. */}
                  <span className="hidden sm:inline">Vérifié le</span>
                  {verifie}
                </span>
              )}
            </div>
            <h3 className="font-titre font-semibold text-encre">
              {outil.nom}
            </h3>
          </div>
        </div>

        <p className="mb-4 line-clamp-3 text-sm text-encre">
          {outil.description}
        </p>

        {/* Lot 102 — min-w-0 sur la rangée tarif : le libellé nowrap du
            span.truncate ne pousse plus la largeur de la carte, il tronque
            avec « … » comme prévu. */}
        <div className="mt-auto flex min-w-0 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-sm font-medium text-encre">
              {outil.tarif || "Voir le site"}
            </span>
            <BadgeNote slug={outil.slug} />
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-bleu transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
      </Link>
    </div>
  );
}

/* ===================================================================== */
/*  EXPORTS — les 3 styles possibles, plus aucune erreur d'import        */
/* ===================================================================== */

export { CarteOutilView, CarteOutilView as CarteOutil };
export default CarteOutilView;
