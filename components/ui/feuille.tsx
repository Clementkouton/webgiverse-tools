// components/ui/feuille.tsx
// ─────────────────────────────────────────────────────────────────
// Lot 101 — composant « Sheet » : panneau qui glisse depuis un bord
// de l'écran (menu de navigation, panneau latéral).
// Inspiré du template 21st.dev/@kevingirelli/components/sheet — mais
// SANS dépendance externe : portail React + animations maison définies
// dans globals.css (feuille-entrer-*, feuille-sortir-*, feuille-fondu).
// Accessibilité assurée ici : touche Échap, clic sur le voile, focus
// initial dans le panneau, piégeage de Tab, retour du focus à la
// fermeture, verrou de défilement du body, role="dialog" aria-modal.
// ─────────────────────────────────────────────────────────────────
"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Côté d'où le panneau apparaît. */
type Cote = "droit" | "gauche" | "haut" | "bas";

/** État d'animation transmis aux sous-composants (data-state). */
type Etat = "open" | "closed";

type ContexteFeuille = { fermer: () => void; etat: Etat };

const ContexteFeuille = React.createContext<ContexteFeuille | null>(null);

function useFeuille(): ContexteFeuille {
  const ctx = React.useContext(ContexteFeuille);
  if (!ctx) {
    throw new Error("Les composants Feuille* doivent être dans <Feuille>.");
  }
  return ctx;
}

const classesCote: Record<Cote, string> = {
  droit: "inset-y-0 right-0 h-full w-[86%] max-w-[400px] border-l",
  gauche: "inset-y-0 left-0 h-full w-[86%] max-w-[400px] border-r",
  haut: "inset-x-0 top-0 h-auto border-b",
  bas: "inset-x-0 bottom-0 h-auto border-t",
};

const animationsCote: Record<Cote, string> = {
  droit:
    "data-[state=open]:[animation:feuille-entrer-droite_0.35s_cubic-bezier(0.32,0.72,0,1)] data-[state=closed]:[animation:feuille-sortir-droite_0.28s_ease-in_forwards]",
  gauche:
    "data-[state=open]:[animation:feuille-entrer-gauche_0.35s_cubic-bezier(0.32,0.72,0,1)] data-[state=closed]:[animation:feuille-sortir-gauche_0.28s_ease-in_forwards]",
  haut: "data-[state=open]:[animation:feuille-entrer-haut_0.35s_cubic-bezier(0.32,0.72,0,1)] data-[state=closed]:[animation:feuille-sortir-haut_0.28s_ease-in_forwards]",
  bas: "data-[state=open]:[animation:feuille-entrer-bas_0.35s_cubic-bezier(0.32,0.72,0,1)] data-[state=closed]:[animation:feuille-sortir-bas_0.28s_ease-in_forwards]",
};

/** Durée de l'animation de sortie (ms) : le panneau reste monté
    pendant ce délai après la fermeture, le temps que l'animation joue. */
const DUREE_SORTIE = 320;

/** Racine : gère l'état ouvert/fermé et le montage différé qui laisse
    jouer l'animation de sortie avant le démontage du panneau. */
function Feuille({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (ouvert: boolean) => void;
  children: React.ReactNode;
}) {
  // « rendu » : le panneau reste dans le DOM pendant l'anim de sortie.
  const [rendu, setRendu] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setRendu(true);
      return;
    }
    const t = setTimeout(() => setRendu(false), DUREE_SORTIE);
    return () => clearTimeout(t);
  }, [open]);

  // Touche Échap → ferme.
  React.useEffect(() => {
    if (!open) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", surTouche);
    return () => document.removeEventListener("keydown", surTouche);
  }, [open, onOpenChange]);

  // Verrou de défilement du body tant que la feuille est ouverte.
  React.useEffect(() => {
    if (!open) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = avant;
    };
  }, [open]);

  const fermer = React.useCallback(() => onOpenChange(false), [onOpenChange]);
  const etat: Etat = open ? "open" : "closed";

  return (
    <ContexteFeuille.Provider value={{ fermer, etat }}>
      {rendu ? children : null}
    </ContexteFeuille.Provider>
  );
}

/** Voile sombre semi-transparent derrière le panneau. */
function FeuilleVoile({ className }: { className?: string }) {
  const { fermer, etat } = useFeuille();
  return (
    <div
      data-slot="feuille-voile"
      data-state={etat}
      aria-hidden
      onClick={fermer}
      className={cn(
        "fixed inset-0 z-50 bg-bleu/45 backdrop-blur-[2px]",
        "data-[state=open]:[animation:feuille-fondu_0.25s_ease-out] data-[state=closed]:[animation:feuille-estompe_0.25s_ease-in_forwards]",
        className
      )}
    />
  );
}

/** Contenu : le panneau lui-même, dans un portail en fin de body.
    Gère le focus initial, le retour de focus et le piégeage de Tab. */
function FeuilleContenu({
  className,
  children,
  cote = "droit",
  "aria-label": libelleAria,
}: {
  className?: string;
  children: React.ReactNode;
  cote?: Cote;
  "aria-label"?: string;
}) {
  const { etat } = useFeuille();
  const panneauRef = React.useRef<HTMLDivElement | null>(null);
  const focusAvantRef = React.useRef<HTMLElement | null>(null);

  // Focus initial dans le panneau + mémorisation de l'élément actif
  // avant l'ouverture, pour le restituer à la fermeture.
  React.useEffect(() => {
    focusAvantRef.current = document.activeElement as HTMLElement | null;
    panneauRef.current?.focus();
    return () => {
      focusAvantRef.current?.focus?.();
    };
  }, []);

  /** Piégeage de Tab : le focus reste dans le panneau. */
  const piegerTab = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const panneau = panneauRef.current;
    if (!panneau) return;
    const focusables = Array.from(
      panneau.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), input:not([disabled]), select, textarea'
      )
    ).filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;
    const premier = focusables[0];
    const dernier = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === premier) {
      e.preventDefault();
      dernier.focus();
    } else if (!e.shiftKey && document.activeElement === dernier) {
      e.preventDefault();
      premier.focus();
    }
  };

  return createPortal(
    <div
      ref={panneauRef}
      role="dialog"
      aria-modal="true"
      aria-label={libelleAria}
      tabIndex={-1}
      data-slot="feuille-contenu"
      data-state={etat}
      onKeyDown={piegerTab}
      className={cn(
        "fixed z-50 flex flex-col gap-0 border-bordure bg-white shadow-[0_16px_48px_rgba(11,27,63,0.25)] outline-none",
        classesCote[cote],
        animationsCote[cote],
        className
      )}
    >
      {children}
      {/* Bouton de fermeture discret en haut à droite du panneau */}
      <FeuilleFermer className="absolute top-4 right-4 grid size-9 place-items-center rounded-[10px] text-bleu/70 transition hover:bg-gris hover:text-bleu focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">
        <X className="size-5" aria-hidden />
        <span className="sr-only">Fermer</span>
      </FeuilleFermer>
    </div>,
    document.body
  );
}

/** Fermeture : bouton qui referme la feuille au clic. */
function FeuilleFermer({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { fermer } = useFeuille();
  return (
    <button
      type="button"
      data-slot="feuille-fermer"
      onClick={fermer}
      className={className}
      {...props}
    >
      {children}
    </button>
  );
}

/** En-tête du panneau : titre + description. */
function FeuilleEntete({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="feuille-entete"
      className={cn("flex flex-col gap-1.5 border-b border-bordure p-5", className)}
      {...props}
    />
  );
}

/** Titre du panneau (rendu en h2, sr-only possible). */
function FeuilleTitre({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      data-slot="feuille-titre"
      className={cn("font-titre text-[18px] leading-6 font-semibold text-bleu", className)}
      {...props}
    />
  );
}

/** Description du panneau (texte secondaire sous le titre). */
function FeuilleDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="feuille-description"
      className={cn("text-[14px] leading-5 text-encre", className)}
      {...props}
    />
  );
}

/** Pied du panneau : actions principales (CTA). */
function FeuillePied({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="feuille-pied"
      className={cn("border-t border-bordure p-5", className)}
      {...props}
    />
  );
}

export {
  Feuille,
  FeuilleFermer,
  FeuilleVoile,
  FeuilleContenu,
  FeuilleEntete,
  FeuilleTitre,
  FeuilleDescription,
  FeuillePied,
};
