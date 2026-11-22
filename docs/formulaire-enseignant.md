# Modifier et publier le formulaire destiné aux enseignants

Le formulaire alimente la table **Signalements**. Colonnes : `Date_signalement`, `Eleve` (référence vers la table Eleves), `Signale_par` (référence vers Personnels), `Motifs` (liste de choix multiples), `Description`, `Statut`.

> Les intitulés des boutons de l'éditeur de formulaire peuvent varier selon la version de Grist. En cas de doute, consulter la documentation officielle de Grist sur les formulaires.

## Modifier les questions

1. Ouvrir la page « Formulaire de signalement (enseignants) » (sous « 4 · Signalements »).
2. Passer en mode édition du formulaire.
3. **Changer un intitulé, le titre ou le texte d'introduction** : cliquer sur le texte et le réécrire.
4. **Réordonner** les champs en les faisant glisser.
5. **Ajouter un champ** : s'il correspond à une colonne existante de la table Signalements, l'ajouter depuis la liste des colonnes disponibles dans l'éditeur. S'il n'existe pas, **créer d'abord la colonne** dans la table Signalements puis l'ajouter au formulaire.
6. **Retirer un champ** du formulaire : la colonne reste dans la table.
7. **Rendre un champ obligatoire** : sélectionner le champ et activer l'option correspondante.
8. **Modifier les choix** des motifs ou du statut : modifier les choix de la colonne dans la table Signalements. Ne pas renommer un choix déjà utilisé sans mettre à jour les lignes existantes.
9. Le message affiché après l'envoi se règle dans les paramètres du formulaire.

## Publier et diffuser

1. Utiliser le bouton de **publication** du formulaire. Seul un **propriétaire** du document peut le faire.
2. Copier le lien et le diffuser au personnel par la messagerie professionnelle ou l'ENT.
3. Pour retirer l'accès : **dépublier**.
4. Après chaque modification importante, **tester** : ouvrir le lien en navigation privée, envoyer un signalement de test, puis supprimer la ligne de test dans la table Signalements.

## Confidentialité : attention à la liste des élèves

Le champ « Élève » est une liste de choix construite à partir de la table Eleves. **Sur un formulaire publié, toute personne disposant du lien peut potentiellement voir cette liste.**

Deux précautions :

- ne diffuser le lien qu'au personnel, jamais sur un site ou un réseau social ;
- ou **remplacer** le champ par une zone de texte « Nom et classe de l'élève » : créer une colonne Texte dans Signalements, l'ajouter au formulaire, retirer le champ « Élève ». La personne qui anime la séance rapproche ensuite le signalement de la fiche de l'élève.

Cette seconde option est recommandée si l'établissement souhaite une diffusion large du lien.

## Ce qui se passe ensuite

Les signalements arrivent avec le statut « Nouveau ». Ils apparaissent à l'ordre du jour (raison « Nouveau signalement ») et passent au statut « Traité » lorsque le suivi de l'élève est enregistré dans la page de saisie.
