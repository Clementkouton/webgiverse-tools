// app/mot-de-passe-oublie/layout.tsx
// Page d'authentification : aucune valeur pour Google → pas d'indexation.
// (La page elle-même est un composant client : la metadata se pose ici.)
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function LayoutMotDePasseOublie({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
