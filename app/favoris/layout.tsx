import type { Metadata } from "next";
import { auth } from "@/auth";
import ExigeConnexion from "@/components/auth/exige-connexion";

// Espace personnel : jamais indexé par Google.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default async function LayoutFavoris({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    return <ExigeConnexion suite="/favoris" />;
  }

  return <>{children}</>;
}
