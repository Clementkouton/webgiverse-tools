// app/sitemap.ts
// ─────────────────────────────────────────────────────────────────
// Sitemap complet du site : pages statiques + séries + outils +
// catégories + skills + tutoriels (hub et fiches) + articles du blog
// et des actualités + bibliothèque de prompts (fiches et catégories).
//
// Les pages d'authentification (/connexion, /inscription) et les
// routes privées ne sont PAS listées : elles sont noindex côté
// metadata, Google n'a rien à en faire.
//
// Le domaine de repli vient de lib/app-url.ts (domaine réel du site,
// jamais localhost) pour des URL de sitemap toujours valides.
// ─────────────────────────────────────────────────────────────────
import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { APP_URL } from "@/lib/app-url";
import { SERIES_WEBGIVERSE } from "@/content/series";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = APP_URL;
  const [outils, categories, skills, tutos, articles, prompts, promptCategories] = await Promise.all([
    prisma.tool.findMany({ where: { statut: "PUBLIE" }, select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ select: { slug: true } }),
    // Lot 38 — défensif : table Skill absente → liste vide, pas d'erreur
    (async () => {
      try {
        const skillModel = (prisma as unknown as Record<string, {
          findMany: (args: { select: { slug: true; majLe: true } }) => Promise<{ slug: string; majLe: Date }[]>;
        } | undefined>)["skill"];
        return skillModel ? await skillModel.findMany({ select: { slug: true, majLe: true } }) : [];
      } catch {
        return [] as { slug: string; majLe: Date }[];
      }
    })(),
    prisma.tuto.findMany({ select: { slug: true, majLe: true } }),
    prisma.article.findMany({
      where: { statut: "PUBLIE" },
      select: { slug: true, majLe: true },
    }),
    prisma.prompt.findMany({ select: { slug: true, majLe: true } }),
    prisma.promptCategorie.findMany({ select: { slug: true } }),
  ]);

  const statiques = [
    "", "/outils", "/agents", "/gratuits", "/open-source", "/categories",
    "/comparer", "/assistant", "/proposer", "/blog", "/series",
    "/actualites", "/tarifs", "/a-propos", "/contact", "/faq",
    "/annonceurs", "/skills", "/prompts", "/modeles", "/populaires",
  ]
    .map((p) => ({ url: `${base}${p}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: p === "" ? 1 : p === "/skills" || p === "/prompts" ? 0.9 : 0.7 }));

  return [
    ...statiques,
    // Les 4 séries Webgiverse (hub + fiches)
    ...SERIES_WEBGIVERSE.map((s) => ({ url: `${base}/series/${s.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    // Fiches outils, catégories et skills
    ...outils.map((o) => ({ url: `${base}/outil/${o.slug}`, lastModified: o.updatedAt, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...categories.map((c) => ({ url: `${base}/categorie/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...skills.map((s) => ({ url: `${base}/skills/${s.slug}`, lastModified: s.majLe, changeFrequency: "monthly" as const, priority: 0.6 })),
    // Tutoriels vidéo : hub + fiches
    { url: `${base}/tutoriels`, changeFrequency: "weekly" as const, priority: 0.8 },
    ...tutos.map((t) => ({ url: `${base}/tutoriels/${t.slug}`, lastModified: t.majLe, changeFrequency: "monthly" as const, priority: 0.7 })),
    // Articles du blog et actualités publiés
    ...articles.map((a) => ({ url: `${base}/articles/${a.slug}`, lastModified: a.majLe, changeFrequency: "monthly" as const, priority: 0.7 })),
    // Bibliothèque de prompts : fiches et catégories
    ...prompts.map((p) => ({ url: `${base}/prompts/${p.slug}`, lastModified: p.majLe, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...promptCategories.map((c) => ({ url: `${base}/prompts/categorie/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.5 })),
  ];
}
