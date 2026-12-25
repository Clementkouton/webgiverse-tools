// app/paiement/retour/layout.tsx
// Page de retour de paiement (contexte privé) : jamais indexée.
// (La page elle-même est un composant client : la metadata se pose ici.)
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function LayoutRetourPaiement({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
