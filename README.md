# VIGIE 5.0 · Cellule de veille

**Un modèle Grist pour préparer les réunions, consigner les décisions et suivre les actions engagées pour chaque élève.** Conçu au collège Jean Jaurès de Gençay, dans l’académie de Poitiers.

**[Ouvrir le guide interactif de VIGIE](https://julientexier86.github.io/repertoire-projets/vigie/)**

Vous débutez ? Cliquez sur le lien ci-dessus, puis choisissez « J’installe VIGIE », « Je rejoins l’équipe » ou « Je suis en réunion ». Le guide s’ouvre dans votre navigateur, sans téléchargement ni compte GitHub.

[**Télécharger le modèle vierge (.grist)**](https://github.com/julientexier86/cellule-de-veille-grist/raw/refs/heads/main/modele/VIGIE-5.0-Installation.grist) · [Essayer avec six élèves fictifs](https://github.com/julientexier86/cellule-de-veille-grist/raw/refs/heads/main/modele/VIGIE-5.0-Decouverte.grist) · [Essayer avec six élèves fictifs](https://github.com/julientexier86/cellule-de-veille-grist/raw/refs/heads/main/modele/VIGIE-5.0-Decouverte.grist) · [Voir les dix widgets](vigie-5.0/widgets)

> **Confidentialité**  
> Le dépôt est public. Travaillez dans un espace Grist privé. Ne déposez jamais ici de copie renseignée, d’export nominatif ou de capture contenant des données d’élèves, y compris dans un signalement de problème.

## Documents à imprimer

- [**Guide complet • PDF, 14 pages**](docs/VIGIE-Guide.pdf) — Installer VIGIE, importer les élèves, conduire une séance et préparer le bilan annuel.
- [**Fiche de séance • PDF, 1 page**](docs/VIGIE-Fiche-seance.pdf) — Imprimer les vérifications à faire avant, pendant et après la réunion.

Le guide accompagne **VIGIE 5.0**. Le modèle contient déjà les six espaces de travail. Après l’import, ouvrez « VIGIE · Accueil » dans la colonne de gauche de Grist. Les exemples sont fictifs. Pour une première prise en main, suivez l’exercice de la page 6.

## Que contient le modèle du 16 décembre 2026 ?

Le fichier ne contient aucun élève, signalement, suivi, action, compte rendu de séance, bilan annuel, historique de saisie ou pièce jointe. Les six motifs de repérage, les sept fonctions génériques, les paramètres et la ligne des indicateurs sont déjà en place.

Les pages **Direction · Habilitations**, **Cellule · GPDS** et **Enseignants · Mes échanges** sont intégrées. Dans Découverte, testez les accès de chaque profil avec des comptes distincts avant tout partage. La direction renseigne le compte Grist exact et le rôle puis vérifie la mention « OK ». L’invitation Grist est une étape séparée. Vérifiez aussi les tables sources et les droits hérités.

**Vous utilisez déjà VIGIE ?** Conservez une sauvegarde privée. Importer le modèle crée un nouveau document vide. La migration des données et des droits reste à effectuer sur une copie. [Retrouver la version 4.1](https://github.com/julientexier86/cellule-de-veille-grist/releases/tag/v4.1.0).

## Première utilisation

1. **Importez** le fichier `VIGIE-5.0-Installation.grist` dans un espace privé. Conservez un exemplaire vierge pour pouvoir recommencer.
2. **Vérifiez les accès** avec des comptes de test. Contrôlez les informations que chaque profil peut consulter et modifier, ainsi que les autorisations demandées par les widgets.
3. **Adaptez les réglages** dans « Paramètres et référentiels ». Le modèle propose l’année 2026–2027, une alerte 14 jours avant le réexamen et un seuil de 60 jours pour une veille prolongée. Dans « Personnels », adaptez les fonctions à votre équipe.
4. **Testez une séance** avec un élève fictif dans « Base élèves ». Suivez le parcours ci-dessous et vérifiez le compte rendu et les échéances avant tout import réel.

Pour importer une liste dans « Base élèves », associez les colonnes du fichier aux champs existants. Vérifiez le résultat sur quelques lignes avant de valider l’ensemble.

| Colonne du fichier | Champ Grist |
| --- | --- |
| Nom | `Nom2` |
| Prénom | `Prenom2` |
| Classe | `Classe` |
| Professeur principal | `Prof_principal` |
| Date de naissance, si nécessaire | `Naissance` |
| Sexe, si nécessaire | `Sexe` |

## Conduire une séance

1. Dans « VIGIE · Accueil », ouvrez « 03 Conduire » puis choisissez **Nouvelle cellule**. Renseignez la date et les présences, puis démarrez la séance.
2. Sans statut, choisissez **Enregistrer le brouillon**. Dans « 2 · Décider », le champ en gras **Décision prise** fournit la mesure du courriel au PP. Réservez les notes internes au bilan. Si elle appelle une action, créez une tâche, indiquez qui en est responsable et fixez une échéance.
3. Choisissez un statut pour chaque fiche avant de clôturer. Sans date de réexamen, le suivi actif revient à la prochaine cellule. Vérifiez la séance et la classe avant d’ouvrir un brouillon Thunderbird. Saisissez vous-même le destinataire.
4. À la réunion suivante, consultez les échéances et la fiche de chaque élève pour faire le point sur les actions engagées.

**Une séance manque au bilan annuel ?** Vérifiez sa date et sa clôture. Seules les séances datées et clôturées alimentent le bilan. Les actions sont suivies dès leur création.

## Les dix widgets

Les liens ouvrent les fichiers sources HTML et JavaScript de chaque widget. Pour utiliser VIGIE, commencez par importer le modèle Grist.

| Besoin | Widget |
| --- | --- |
| Configurer le modèle | [Mode d’emploi](vigie-5.0/widgets/mode-d-emploi) |
| Préparer les situations à examiner | [Intégrer les signalements](vigie-5.0/widgets/integrer-signalements) |
| Consigner les décisions et les tâches | [VIGIE · Accueil → 03 Conduire](vigie-5.0/widgets/saisie-en-seance) |
| Relire le parcours individuel | [Fiche élève](vigie-5.0/widgets/fiche-eleve) |
| Examiner les situations d’une classe | [Synthèse par classe](vigie-5.0/widgets/synthese-par-classe) |
| Préparer le compte rendu de la réunion | [Compte rendu imprimable](vigie-5.0/widgets/compte-rendu-imprimable) |
| Lister les tâches à suivre | [Échéances à imprimer](vigie-5.0/widgets/echeances-a-imprimer) |
| Faire le point sur l’année | [Bilan annuel](vigie-5.0/widgets/bilan-annuel) |
| Échanger avec la cellule | [Mes échanges](vigie-5.0/widgets/enseignants) |
| Coordonner les suivis | [GPDS](vigie-5.0/widgets/gpds) |
| Échanger avec la cellule | [Mes échanges](vigie-5.0/widgets/enseignants) |
| Coordonner les suivis | [GPDS](vigie-5.0/widgets/gpds) |

## Versions et licence

La [documentation historique de la version 2](https://github.com/julientexier86/cellule-de-veille-grist/blob/f1e7b8a3720c0f3e513cd3c5e5383b1cb395253b/README.md) reste disponible pour les établissements qui utilisent cette ancienne édition.

Licence [GNU AGPL v3.0](LICENSE). Projet réalisé avec l’assistance de Claude pour la conception, la programmation et la documentation initiale.
