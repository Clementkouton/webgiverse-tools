// components/layout/menu-flottant.tsx
// ─────────────────────────────────────────────────────────────────
// Lot 101 — MENU FLOTTANT (demande : « je veux un menu flottant et
// responsive » d'après le template 21st.dev/@kevingirelli/components/sheet).
//
// · Un bouton rond fixe en bas à droite de l'écran (visible partout,
//   mobile comme PC) ouvre un panneau « Sheet » qui glisse depuis la
//   droite (composant components/ui/feuille.tsx, Radix Dialog en
//   dessous : focus piégé, touche Échap, clic sur le voile, verrou de
//   défilement, accessibilité aria).
// · Le panneau regroupe TOUTE la navigation du site : Annuaire,
//   Apprendre, Site — le lien de la section en cours est surligné.
// · Le pied du panneau adapte son CTA à la session : Connexion,
//   Mon espace ou Espace Admin (même logique que le header).
// · Connecté : une ligne « Se déconnecter » (icône LogOut, accent
//   rouge) apparaît sous le CTA. Déconnexion RÉELLE côté client :
//   POST /api/auth/signout via signOut() de next-auth/react puis
//   rechargement complet de la page — le cookie de session est
//   effacé pour de bon (même mécanisme éprouvé que le bouton du
//   dashboard, voir components/auth/bouton-deconnexion.tsx).
// · Dans le dashboard et la console admin le bouton flottant disparaît
//   (ces espaces ont leur propre navigation latérale).
// Lot 102 — bouton flottant plus discret sur mobile : size-12 sous sm
// (48 px au lieu de 56), size-14 conservé dès sm.
// ─────────────────────────────────────────────────────────────────
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  Code2,
  FolderHeart,
  Gift,
  GraduationCap,
  HelpCircle,
  Info,
  LayoutGrid,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Scale,
  Sparkles,
  TrendingUp,
  Wand2,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { signOut } from "next-auth/react";
import {
  Feuille,
  FeuilleContenu,
  FeuilleDescription,
  FeuilleEntete,
  FeuillePied,
  FeuilleTitre,
} from "@/components/ui/feuille";
import { Bouton } from "@/components/ui/bouton";
import { LienLogo } from "@/components/commun/logo";
import { cn } from "@/lib/utils";

/** Un lien du menu : destination, libellé et icône. */
type LienMenu = { href: string; label: string; icone: LucideIcon; base?: string };

/** Navigation complète du panneau, groupée comme sur le site. */
const GROUPES: Array<{ titre: string; liens: LienMenu[] }> = [
  {
    titre: "Annuaire",
    liens: [
      { href: "/outils", label: "Outils IA", icone: Wrench, base: "/outils" },
      { href: "/agents", label: "Agents IA", icone: Bot, base: "/agents" },
      { href: "/outils?tri=populaire", label: "Meilleurs outils", icone: TrendingUp },
      { href: "/gratuits", label: "Gratuits", icone: Gift, base: "/gratuits" },
      { href: "/open-source", label: "Open source", icone: Code2, base: "/open-source" },
      { href: "/comparer", label: "Comparer", icone: Scale, base: "/comparer" },
      { href: "/categories", label: "Catégories", icone: LayoutGrid, base: "/categories" },
    ],
  },
  {
    titre: "Apprendre",
    liens: [
      { href: "/prompts", label: "Prompts IA", icone: Wand2, base: "/prompts" },
      { href: "/tutoriels", label: "Tutoriels", icone: GraduationCap, base: "/tutoriels" },
      { href: "/skills", label: "Skills", icone: Zap, base: "/skills" },
      { href: "/blog", label: "Blog", icone: Newspaper, base: "/blog" },
      { href: "/actualites", label: "Actualités", icone: LayoutGrid, base: "/actualites" },
    ],
  },
  {
    titre: "Site",
    liens: [
      { href: "/tarifs", label: "Passer Premium", icone: Sparkles, base: "/tarifs" },
      { href: "/favoris", label: "Mes favoris", icone: FolderHeart, base: "/favoris" },
      { href: "/a-propos", label: "À propos", icone: Info, base: "/a-propos" },
      { href: "/faq", label: "FAQ", icone: HelpCircle, base: "/faq" },
      { href: "/contact", label: "Contact", icone: Mail, base: "/contact" },
    ],
  },
];

type ContexteMenuFlottant = { ouvrir: () => void; fermer: () => void };

const ContexteMenu = createContext<ContexteMenuFlottant | null>(null);

/** Hook : ouvre le panneau depuis n'importe quel composant client
    (utilisé par le hamburger du header). */
export function useMenuFlottant(): ContexteMenuFlottant {
  const ctx = useContext(ContexteMenu);
  if (!ctx) {
    throw new Error(
      "useMenuFlottant doit être utilisé à l'intérieur de <FournisseurMenuFlottant>."
    );
  }
  return ctx;
}

export function FournisseurMenuFlottant({ children }: { children: ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  const [connecte, setConnecte] = useState(false);
  const [estAdmin, setEstAdmin] = useState(false);
  const [deconnexionEnCours, setDeconnexionEnCours] = useState(false);
  const chemin = usePathname();

  const ouvrir = useCallback(() => setOuvert(true), []);
  const fermer = useCallback(() => setOuvert(false), []);

  // Session vérifiée à chaque ouverture du panneau : le CTA du pied
  // affiche toujours le bon libellé (Connexion / Mon espace / Admin).
  useEffect(() => {
    if (!ouvert) return;
    let vivant = true;
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s) => {
        if (!vivant) return;
        setConnecte(Boolean(s?.user));
        setEstAdmin(s?.user?.role === "ADMIN");
      })
      .catch(() => {});
    return () => {
      vivant = false;
    };
  }, [ouvert]);

  // Dans les espaces privés : ni bouton flottant ni panneau.
  const espacePrive =
    chemin.startsWith("/dashboard") || chemin.startsWith("/admin");

  // CTA de session — même logique que le header.
  const hrefEspace = estAdmin ? "/admin" : connecte ? "/dashboard" : "/connexion";
  const libelleEspace = estAdmin
    ? "Espace Admin"
    : connecte
      ? "Mon espace"
      : "Connexion";

  /** Le lien est actif quand on est déjà dans sa section. */
  const lienActif = (l: LienMenu) => Boolean(l.base) && chemin.startsWith(l.base!);

  return (
    <ContexteMenu.Provider value={{ ouvrir, fermer }}>
      {children}

      {!espacePrive && (
        <>
          {/* ── Bouton flottant ─────────────────────────────────── */}
          {/* Lot 102 — size-12 sous sm : moins d'emprise sur l'écran
              mobile, la taille 56 px reste la référence dès sm. */}
          <button
            type="button"
            onClick={ouvrir}
            aria-haspopup="dialog"
            aria-label="Ouvrir le menu"
            className="fixed right-5 bottom-5 z-40 grid size-12 cursor-pointer place-items-center rounded-full bg-bleu text-white shadow-[0_10px_30px_rgba(11,27,63,0.35)] ring-1 ring-white/15 transition duration-200 hover:scale-105 hover:bg-bleu/90 active:scale-95 sm:size-14 sm:right-6 sm:bottom-6"
          >
            <Menu className="size-6" aria-hidden />
          </button>

          {/* ── Panneau Sheet (glisse depuis la droite) ─────────── */}
          <Feuille open={ouvert} onOpenChange={setOuvert}>
            <FeuilleContenu cote="droit" aria-label="Menu de navigation">
              <FeuilleEntete className="flex items-center pr-14">
                <LienLogo />
                <FeuilleTitre className="sr-only">Menu de navigation</FeuilleTitre>
                <FeuilleDescription className="sr-only">
                  Toutes les sections du site Webgiverse, groupées par thème.
                </FeuilleDescription>
              </FeuilleEntete>

              <nav
                aria-label="Menu de navigation"
                className="flex-1 overflow-y-auto overscroll-contain p-4"
              >
                {GROUPES.map((g, i) => (
                  <div key={g.titre} className={cn(i > 0 && "mt-5")}>
                    <p className="px-3 pb-2 text-[12px] leading-4 font-semibold tracking-wide text-encre uppercase">
                      {g.titre}
                    </p>
                    <ul className="grid gap-1">
                      {g.liens.map((l) => {
                        const actif = lienActif(l);
                        return (
                          <li key={l.href}>
                            <Link
                              href={l.href}
                              onClick={fermer}
                              aria-current={actif ? "page" : undefined}
                              className={cn(
                                "flex items-center gap-3 rounded-champ px-3 py-2.5 text-[15px] leading-5 font-medium transition",
                                actif
                                  ? "bg-sky-500/10 text-sky-500"
                                  : "text-bleu hover:bg-gris hover:text-sky-500"
                              )}
                            >
                              <span
                                aria-hidden
                                className={cn(
                                  "grid size-8 shrink-0 place-items-center rounded-[9px] transition",
                                  actif
                                    ? "bg-sky-500 text-white"
                                    : "bg-gris text-sky-500"
                                )}
                              >
                                <l.icone className="size-4" />
                              </span>
                              {l.label}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </nav>

              <FeuillePied className="grid gap-2">
                <Bouton asChild taille="md" className="w-full">
                  <Link href={hrefEspace} onClick={fermer}>{libelleEspace}</Link>
                </Bouton>
                {connecte ? (
                  /* Connecté : déconnexion réelle (POST /api/auth/signout
                     + rechargement complet) — même mécanisme que le bouton
                     « Se déconnecter » du dashboard. */
                  <button
                    type="button"
                    disabled={deconnexionEnCours}
                    onClick={() => {
                      setDeconnexionEnCours(true);
                      signOut({ redirectTo: "/" }).catch(() =>
                        setDeconnexionEnCours(false)
                      );
                    }}
                    className="flex min-h-11 w-full items-center gap-3 rounded-champ px-3 py-2.5 text-[15px] leading-5 font-medium text-red-600 transition hover:bg-red-50 active:scale-[0.99] disabled:cursor-wait disabled:opacity-60"
                  >
                    <span
                      aria-hidden
                      className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-red-50 text-red-600"
                    >
                      {deconnexionEnCours ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <LogOut className="size-4" />
                      )}
                    </span>
                    {deconnexionEnCours ? "Déconnexion…" : "Se déconnecter"}
                  </button>
                ) : (
                  <p className="text-center text-[12px] leading-4 text-encre">
                    Compte gratuit : favoris, listes et assistant IA inclus.
                  </p>
                )}
              </FeuillePied>
            </FeuilleContenu>
          </Feuille>
        </>
      )}
    </ContexteMenu.Provider>
  );
}
