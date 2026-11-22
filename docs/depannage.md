# Dépannage

## Après l'import

- **Tuiles à 0, listes vides, formules en erreur** : la table `Parametres` est vide. Page 0 → « Initialiser les référentiels ». Les formules de la table Eleves lisent la première ligne de `Parametres`.
- **« Aucun élève dans la base »** : importer la liste (gabarit `modele/gabarit-import-eleves.xlsx`).
- **Personnels vide dans les listes de présents** : lancer l'initialisation, ou ajouter les personnes dans la table `Personnels`.

## Pendant l'utilisation

- **L'enregistrement est refusé** : un message rouge s'affiche en bas de la fiche. Il faut un statut et, sauf levée de veille, une date de réexamen.
- **Un élève n'apparaît pas dans la liste** : utiliser « Ajouter un autre élève » (recherche par nom ou classe). La liste ne contient par défaut que les élèves à examiner.
- **Un élève reste en veille alors qu'il est sorti** : son dernier suivi doit avoir le statut de levée défini dans `Parametres.Statut_levee` (« Levée de veille » par défaut).
- **Un suivi saisi par erreur** : le supprimer dans la vue « Tous les suivis » (ou « Suivis — données brutes »). Les indicateurs se recalculent.
- **L'impression ne démarre pas** : autoriser les fenêtres surgissantes pour le site Grist ; sinon utiliser l'impression du navigateur sur la page.

## Après une modification

- **Des cellules affichent un nombre à la place d'un nom** : colonne de référence sans affichage du nom. Dans le panneau de la colonne, choisir la colonne à afficher.
- **Erreurs `AttributeError` ou `#REF` dans les formules** : une colonne a été renommée. Utiliser l'historique d'annulation de Grist, ou renommer la colonne avec son identifiant d'origine (voir `modele-de-donnees.md`).
- **Un widget affiche « Chargement… » sans fin** : ouvrir la console du navigateur (F12) pour voir l'erreur ; vérifier l'accès complet du widget et les noms de tables.

## Droits d'accès

- **Un lecteur voit des champs sensibles** : revoir les règles d'accès du document (menu « Règles d'accès ») ; vérifier que le compte est bien « Lecteur » et non « Éditeur ».
