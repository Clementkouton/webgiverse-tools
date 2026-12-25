import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { autoriserRequete, ipClient } from "@/lib/limitation-debit";

export async function GET(req: Request) {
  // Route publique : 30 requêtes/minute par IP (le formulaire qui
  // l'appelle n'a besoin que d'un appel par outil, la limite garde une
  // large marge tout en fermant la porte au mass-crawl de la base).
  const ip = ipClient(req.headers);
  if (!autoriserRequete(`outils-info-ip:${ip}`, 30, 60_000)) {
    return Response.json({ erreur: "Trop de requêtes. Ralentis un instant." }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("outil");
  if (!slug) {
    return NextResponse.json({ erreur: "Slug requis." }, { status: 400 });
  }

  const outil = await prisma.tool.findUnique({
    where: { slug },
    select: {
      nom: true,
      slug: true,
      logo: true,
      description: true,
      tarif: true,
      gratuit: true,
      statut: true,
    },
  });

  if (!outil || outil.statut !== "PUBLIE") {
    return NextResponse.json({ erreur: "Outil introuvable." }, { status: 404 });
  }

  return NextResponse.json({
    nom: outil.nom,
    slug: outil.slug,
    logo: outil.logo,
    description: outil.description,
    tarif: outil.tarif,
    gratuit: outil.gratuit,
  });
}
