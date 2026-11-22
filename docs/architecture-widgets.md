# Architecture des widgets personnalisés

Huit pages du document utilisent un widget Grist « personnalisé » dont le code (HTML et JavaScript) est stocké dans les options du widget (constructeur de widget personnalisé). Les sources sont dans `widgets/<nom>/widget.html` et `widgets/<nom>/widget.js`.

## Principes communs

- `grist.ready({requiredAccess: 'full'})` : accès complet au document, nécessaire pour lire plusieurs tables.
- Lecture : `grist.docApi.fetchTable('Table')` renvoie des colonnes ; une fonction `toRows` les convertit en lignes.
- Écriture : `grist.docApi.applyUserActions([...])` avec les actions Grist (`AddRecord`, `UpdateRecord`, `BulkRemoveRecord`…).
- Rechargement : `grist.onRecords(load)` recharge les données quand la table liée change.
- **Dates** : Grist stocke les dates en secondes depuis 1970 (UTC, minuit) ; les widgets convertissent avec `dfr()` (affichage) et `dsec()` (écriture).
- **Listes de références** (`RefList`) : tableau `['L', id1, id2…]`.
- **Impression** : construction d'un document HTML autonome (A4 paysage), ouverture dans une fenêtre, appel de `print()`.
- **Échappement** : toutes les valeurs saisies sont échappées par `esc()` avant insertion dans le HTML.
- **Aucune bibliothèque tierce**, aucun appel réseau.

## widgets/saisie-en-seance

Le plus complet.

- État `S` : séances, élèves, suivis, personnels, actions, séance courante, élève sélectionné, formulaire en cours.
- **Priorité** (`prio`) : 0 signalement en attente ; 1 veille trop longue ; 2 réexamen échu ; 3 réexamen proche ; 4 autres ; 5 en veille sans date.
- **Raison** (`reasonOf`) : texte issu de `Eleves.Raison_ordre_du_jour` et de l'alerte de durée.
- **Enregistrement** (`saveSuivi`) : contrôle du statut et de la date de réexamen ; création ou mise à jour du suivi ; passage des signalements ouverts de l'élève à « Traité » ; création des actions saisies à l'étape 3 (une deuxième requête, car l'identifiant du suivi nouvellement créé est nécessaire).
- **Cellules** : création (`AddRecord` avec numéro suivant) ou modification (niveaux, présents, excusés).

## Autres widgets

- `compte-rendu-imprimable` : une séance, tableau des suivis et des actions ; case « inclure les observations ».
- `fiche-eleve` : recherche d'un élève ; historique des suivis, actions, signalements.
- `integrer-signalements` : liste des signalements « Nouveau » ou « À l'ordre du jour », choix de la cellule cible. Pour chaque élève : si un suivi existe déjà dans cette cellule, ajout du texte (« [Signalement du … par …] … ») aux observations et cochage des motifs ; sinon création d'un suivi sans statut. Les signalements passent à « À l'ordre du jour » et mémorisent la cellule (`Cellule_integree`). Les motifs sont rapprochés par leurs cinq premières lettres. Remarque : la création d'un suivi comptant une séance, un élève sans suivi antérieur apparaît « en veille » dès l'intégration ; le statut se précise à la saisie en séance.
- `synthese-par-classe` : élèves `En_veille` regroupés par classe (professeur principal le plus fréquent), colonnes limitées : difficultés (hors situation personnelle, sauf case « point de vigilance » sans détail), objectif, action, réexamen. Décochage par élève avant impression ; une feuille A4 portrait par classe.
- `echeances-a-imprimer` : réexamens, actions et veilles trop longues dans un horizon choisi.
- `bilan-annuel` : calcul des chiffres clés ; `AddRecord` ou `UpdateRecord` dans `BilansAnnuels` à l'archivage.
- `mode-d-emploi` : texte et bouton d'initialisation des référentiels (ajoute uniquement les lignes manquantes dans `Parametres`, `Indicateurs`, `Motifs`, `Personnels`).

## Modifier un widget

1. Copier le document avant modification.
2. Modifier le code dans l'éditeur du widget personnalisé (ou, pour un développement plus confortable, l'héberger à part et pointer le widget vers son adresse).
3. Respecter les identifiants de colonnes (voir `modele-de-donnees.md`).
4. Tester avec des données fictives.

## Pièges connus

- **Ne pas inclure** de balises HTML complètes ni de motifs jugés suspects par certains pare-feux dans les widgets collés via des outils automatiques.
- Les **fenêtres surgissantes** doivent être autorisées pour l'impression.
- `fetchTable` ne renvoie pas les colonnes d'affichage des références ; utiliser l'identifiant et rechercher dans la table cible (c'est ce que font les widgets).
