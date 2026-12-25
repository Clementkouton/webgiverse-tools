// lib/app-url.ts — URL canonique du site, partagée par tout ce qui
// construit des liens absolus (metadataBase du layout, sitemap, robots,
// JSON-LD…). La variable d'environnement NEXT_PUBLIC_APP_URL reste
// prioritaire ; le repli est le domaine réel du site (celui utilisé
// dans la documentation de l'API /api/v1/listes), pas un domaine de
// développement : un repli localhost en production casserait les
// canonicals, l'Open Graph et le sitemap silencieusement.
export const APP_URL = (
  process.env.NEXT_PUBLIC_APP_URL ?? "https://webgiverse.com"
).replace(/\/+$/, "");
