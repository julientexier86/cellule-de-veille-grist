# Contribuer

Merci de votre intérêt. Les retours d'établissements sont précieux.

## Avant de proposer quoi que ce soit

- **Aucune donnée réelle d'élève** dans une demande de modification, une discussion, une capture d'écran ou un fichier joint. Utilisez les données fictives de `demo/`.
- Décrivez votre contexte (collège, lycée, LP), la version de Grist et ce que vous attendiez.

## Types de contributions

- **Signaler une anomalie** : étapes pour reproduire, résultat attendu, résultat obtenu, capture d'écran **sans donnée réelle**.
- **Proposer une amélioration** : besoin, usage concret, contraintes de confidentialité.
- **Adapter le modèle** à un autre type d'établissement : décrire les différences (niveaux, vocabulaire, motifs).
- **Documentation** : corrections, précisions, traductions.

## Modifier le code des widgets

1. Modifier les fichiers de `widgets/` ; garder un seul fichier JS et un fichier HTML par widget, sans bibliothèque externe, sans appel réseau.
2. Respecter les identifiants de colonnes décrits dans `docs/modele-de-donnees.md`.
3. Tester dans une copie du modèle avec les données fictives de `demo/`.
4. Si le widget change, reporter le changement dans le fichier `.grist` : le code y est stocké dans les options du widget.

## Licence

En contribuant, vous acceptez que votre contribution soit publiée sous licence AGPL-3.0, comme le reste du dépôt.
