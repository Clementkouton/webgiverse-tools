// app/reinitialiser/layout.tsx
// Page d'authentification (token de réinitialisation) : jamais indexée.
// (La page elle-même est un composant client : la metadata se pose ici.)
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function LayoutReinitialiser({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
