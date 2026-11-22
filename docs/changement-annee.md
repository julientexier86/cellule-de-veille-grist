# Changement d'année scolaire

À faire en juin ou en début septembre.

1. **Archiver le bilan** : page « Bilan annuel » → imprimer, puis « Archiver le bilan de l'année ». Les chiffres sont conservés dans la table `BilansAnnuels` et alimentent la comparaison d'une année à l'autre.
2. **Dupliquer** le document en « Cellule de veille — archive AAAA-AAAA » (menu du document → enregistrer une copie). Cette copie reste l'archive consultable ; restreindre son accès aux personnes habilitées et fixer sa durée de conservation avec l'établissement.
3. Dans le document de travail, **vider** les tables **Suivis, Actions, Signalements, Cellules** (sélectionner toutes les lignes, supprimer). Ne pas supprimer les colonnes. **Ne pas** vider `BilansAnnuels`.
4. **Table Eleves** : supprimer les élèves qui quittent l'établissement (3e) et importer la nouvelle liste (gabarit `modele/gabarit-import-eleves.xlsx`). Pour garder la continuité d'un élève encore en veille en septembre, le recréer lors de la première séance (statut « Suivi en cours », objectif et réexamen datés).
5. **Table Parametres** : mettre à jour `Annee_scolaire`, vérifier les deux délais.
6. **Table Personnels** : mettre à jour ; décocher « Actif » pour les départs plutôt que supprimer.
7. **Table Indicateurs** : conserver la ligne unique « Indicateurs globaux ».
8. **Contrôle** : ouvrir le tableau de bord, créer la première séance, saisir un élève, vérifier l'absence d'erreur de formule.
