#!/usr/bin/env python3
"""Publication du Lot 97 — exécuté par GitHub Actions (workflow
publie-lot.yml) avec le GITHUB_TOKEN du dépôt :
  1. applique webgiverse-lot97.patch sur le checkout ;
  2. commet les 10 fichiers modifiés ;
  3. pousse vers main ;
  4. se supprime elle-même avec le patch (le push de nettoyage
     re-déclenche le workflow, qui sort immédiatement : fichier absent).
Le patch a été généré depuis l'arbre validé (tsc 0 erreur) sur c7278d5.
"""
from pathlib import Path
import subprocess
import sys

RACINE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")


def git(*args: str) -> None:
    subprocess.run(["git", *args], cwd=RACINE, check=True)


PATCH = "webgiverse-lot97.patch"
if not (RACINE / PATCH).exists():
    print("Patch absent — rien à faire.")
    sys.exit(0)

# 1. Applique le patch (contexte exact du dépôt distant c7278d5 ;
#    patch minimal généré avec -U0 → il faut --unidiff-zero)
git("apply", "--unidiff-zero", "--whitespace=nowarn", PATCH)

# 2. Nettoyage : le patch et ce script ne doivent pas rester dans main
git("rm", "-q", "-f", PATCH, "scripts/publie-lot.py")

# 3. Commit + push
git("config", "user.name", "webgiverse-publie")
git("config", "user.email", "actions@users.noreply.github.com")
git("add", "-A")
git(
    "commit",
    "-m",
    "Lot 97 — REFONTE 21st.dev/shadcn : boutons et badges droits "
    "+ page tutoriel vidéo/notes côte à côte",
    "-m",
    "- bouton.tsx / badge.tsx : fin du skew parallélogramme — bords droits, "
    "coins arrondis, ombres douces et états de survol du langage 21st.dev ; "
    "API inchangée (aucune page cassée)",
    "- champ.tsx : anneau de focus discret en plus du bord",
    "- page tutoriel : lecteur réduit en grille deux colonnes, titre et "
    "badges pleine largeur, colonne latérale collante avec le bloc "
    "« Mes notes sur ce tutoriel » en premier (noter sans défiler), "
    "puis fiche résumé et assistant IA ; conteneur max-w-6xl",
    "- 18 classes skew brutes normalisées ; tsc --noEmit : 0 erreur",
)
git("push", "origin", "HEAD:main")
print("Lot 97 publié sur main.")

# 4. Bonus — supprime la branche de test du plugin (créée lors d'un test
#    d'accès en écriture). Best-effort : ne fait jamais échouer la course.
subprocess.run(
    ["git", "push", "origin", "--delete", "zz-test-acces-plugin"],
    cwd=RACINE,
    check=False,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
