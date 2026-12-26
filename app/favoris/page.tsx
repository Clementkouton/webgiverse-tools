// app/favoris/page.tsx
"use client";

// Page publique /favoris : grille des favoris + VRAI export PDF.
// Le bouton « Télécharger en PDF » génère un PDF local (jsPDF) qui
// se télécharge automatiquement dans le dossier Téléchargements.
import { useEffect, useState } from "react";
import Link from "next/link";
import { Coins, Lock, NotebookPen, Star, Wrench } from "lucide-react";
import BoutonExportPdf, { type OutilExport } from "@/components/pdf/bouton-export-pdf";

const LIBELLES: Record<string, string> = {
  A_TESTER: "À tester",
  EN_COURS: "En cours",
  ADOPTE: "Adopté",
};

const COULEURS: Record<string, string> = {
  A_TESTER: "bg-amber-100 text-amber-700",
  EN_COURS: "bg-blue-100 text-blue-700",
  ADOPTE: "bg-emerald-100 text-emerald-700",
};

export default function PageFavoris() {
  const [favoris, setFavoris] = useState<any[]>([]);
  const [connecte, setConnecte] = useState(true);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    fetch("/api/favoris/liste")
      .then((r) => r.json())
      .then((d) => {
        setConnecte(Boolean(d.connecte));
        setFavoris(d.favoris ?? []);
      })
      .catch(() => setFavoris([]))
      .finally(() => setChargement(false));
  }, []);

  async function retirer(slug: string) {
    // Retire de l'affichage immédiatement, puis utilise TON API existante
    setFavoris((anciens) => anciens.filter((f) => f.tool?.slug !== slug));
    await fetch("/api/favoris", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ outil: slug }),
    }).catch(() => null);
  }

  // Données prêtes pour le PDF (nom, description, tarif, note, statut…)
  const outilsPourPdf: OutilExport[] = favoris
    .filter((f) => f.tool?.slug)
    .map((f) => ({
      nom: f.tool.nom ?? "Outil",
      description: f.tool.description ?? "",
      tarif: f.tool.tarif ?? "",
      slug: f.tool.slug,
      gratuit: Boolean(f.tool.gratuit),
      logo: f.tool?.logo ?? null, // Lot 63 — logo transmis au PDF
      note: f.note ?? null,
      statut: f.statut ?? undefined,
    }));

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="mb-2 text-3xl font-bold">Mes favoris</h1>
          <p className="text-gray-500">
            Les outils IA que tu as suivis, en un seul endroit.
          </p>
        </div>
        {outilsPourPdf.length > 0 && (
          <BoutonExportPdf
            titre="Mes favoris Webgiverse"
            sousTitre="Ma sélection personnelle d'outils IA"
            fichier="mes-favoris-webgiverse"
            libelle="Télécharger en PDF"
            outils={outilsPourPdf}
          />
        )}
      </div>

      {chargement ? (
        <p className="text-gray-400">Chargement…</p>
      ) : !connecte ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center">
          <span className="mx-auto mb-4 grid size-16 place-items-center rounded-xl bg-sky-500/10">
            <Lock className="size-8 text-sky-500" aria-hidden />
          </span>
          <p className="mb-4 font-medium">Connecte-toi pour voir tes favoris.</p>
          <Link
            href="/connexion"
            className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600"
          >
            Se connecter
          </Link>
        </div>
      ) : favoris.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center">
          <Star className="mx-auto mb-2 size-10 text-gray-300" aria-hidden />
          <p className="font-medium">Aucun favori pour l'instant.</p>
          <p className="text-sm text-gray-500">
            Clique sur l'étoile d'un outil pour l'enregistrer ici.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favoris.map((f: any) => {
            const outil = f.tool ?? {};
            return (
              <div
                key={f.id}
                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {outil.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={outil.logo}
                          alt=""
                          className="h-10 w-10 rounded-lg object-contain"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100">
                          <Wrench className="size-5 text-sky-500" aria-hidden />
                        </div>
                      )}
                      <h2 className="font-semibold">{outil.nom ?? "Outil"}</h2>
                    </div>
                    <span
                      className={`rounded-[7px]  not-italic px-2 py-0.5 text-xs font-medium ${
                        COULEURS[f.statut] ?? "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {LIBELLES[f.statut] ?? f.statut}
                    </span>
                  </div>
                  <p className="line-clamp-3 text-sm text-gray-500">
                    {outil.description ?? ""}
                  </p>
                  {f.note ? (
                    <p className="mt-2 flex items-center gap-1 text-xs italic text-gray-400">
                      <NotebookPen className="size-3.5 shrink-0" aria-hidden /> {f.note}
                    </p>
                  ) : null}
                  {outil.tarif ? (
                    <p className="mt-2 flex items-center gap-1 text-xs font-medium text-gray-400">
                      <Coins className="size-3.5 shrink-0" aria-hidden /> {outil.tarif}
                    </p>
                  ) : null}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <Link
                    href={`/outil/${outil.slug}`}
                    className="text-sm font-medium text-sky-500 hover:underline"
                  >
                    Voir la fiche →
                  </Link>
                  <button
                    type="button"
                    onClick={() => retirer(outil.slug)}
                    className="text-sm text-rose-500 hover:underline"
                  >
                    Retirer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
