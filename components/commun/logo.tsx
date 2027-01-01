// components/commun/logo.tsx — identité « W + Webgiverse + Hub »
import Link from "next/link";

export function LogoWebgiverse({ compacte = false }: { compacte?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      {/* Lot 102 — logo plus discret sur mobile (w-36) ; tablette/PC inchangés. */}
      <img src="/Logo-Webgiverse-Tools.png" className="w-36 md:w-44 lg:w-52" alt="Webgiverse Tools" />
    </span>
  );
}

export function LienLogo() {
  return (
    <Link href="/" aria-label="Webgiverse Tools — accueil" className="shrink-0">
      <LogoWebgiverse />
    </Link>
  );
}
