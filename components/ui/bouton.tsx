// components/ui/bouton.tsx
// Lot 97 — REFONTE VISUELLE 21st.dev / shadcn : boutons DROITS (fini le
// skew parallélogramme), coins arrondis 10 px, ombres douces et états de
// survol nets — le langage des composants modernes. L'API publique est
// inchangée (variante, taille, asChild, LignesBouton) : aucune page n'est
// cassée, tout le site adopte le nouveau style automatiquement.
"use client";
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const boutonVariants = cva(
  "group inline-flex shrink-0 items-center justify-center rounded-[10px] text-[14px] leading-5 font-semibold transition duration-200 active:scale-[0.98] active:duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[18px] [&_svg]:shrink-0",
  {
    variants: {
      variante: {
        primaire:
          "bg-sky-500 text-white shadow-[0_1px_2px_rgba(11,27,63,0.14),0_4px_14px_rgba(0,127,255,0.22)] hover:bg-sky-500-clair hover:shadow-[0_2px_6px_rgba(11,27,63,0.14),0_6px_20px_rgba(0,127,255,0.30)] active:bg-sky-500",
        secondaire:
          "border border-bordure bg-white text-bleu shadow-[0_1px_2px_rgba(11,27,63,0.06)] hover:border-sky-500/50 hover:text-sky-500 hover:shadow-[0_1px_2px_rgba(11,27,63,0.06),0_4px_14px_rgba(0,127,255,0.12)]",
        fantome: "text-bleu hover:bg-bleu/[0.06]",
        sombre:
          "border border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20",
        danger:
          "border border-red-200 bg-white text-red-600 shadow-[0_1px_2px_rgba(11,27,63,0.06)] hover:border-red-300 hover:bg-red-50",
        indigo:
          "bg-primaire text-white shadow-[0_1px_2px_rgba(11,27,63,0.14),0_4px_14px_rgba(93,135,255,0.25)] hover:bg-primaire-fonce",
        indigoDoux:
          "border border-primaire/30 bg-primaire/10 text-primaire-texte hover:border-primaire/60 hover:bg-primaire/15",
      },
      taille: {
        sm: "min-h-10 px-4 text-[14px] leading-5",
        md: "min-h-11 px-6 text-[15px] leading-6",
        lg: "min-h-12 px-8 text-[16px] leading-7",
      },
    },
    defaultVariants: { variante: "primaire", taille: "md" },
  }
);

export function Bouton({
  className,
  variante,
  taille,
  asChild = false,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof boutonVariants> & { asChild?: boolean }) {
  const classes = cn(boutonVariants({ variante, taille }), className);

  // asChild (ex: <Link>) : les classes (dont le redimensionnement des
  // icônes svg) s'appliquent directement à l'enfant.
  if (asChild && React.isValidElement(children)) {
    const enfant = children as React.ReactElement<{
      className?: string;
      children?: React.ReactNode;
    }>;

    return React.cloneElement(
      enfant,
      {
        ...(props as object),
        className: cn(classes, enfant.props.className),
      } as React.HTMLAttributes<HTMLElement>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}

/* ── Décor « signal » du CTA Premium (page Prompts) ────────────────
   Trois lignes horizontales comme un signal émis — garde le souvenir
   des anciennes « lignes de vitesse » mais dans le style droit. */
export function LignesBouton({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 flex-col gap-[3.5px]", className)}
    >
      <span className="ml-auto h-[2.5px] w-[15px] rounded-[7px] bg-[#baf5ff]" />
      <span className="h-[2.5px] w-[19px] rounded-[7px] bg-[#baf5ff]" />
      <span className="mx-auto h-[2.5px] w-[10px] rounded-[7px] bg-[#baf5ff]" />
    </span>
  );
}
