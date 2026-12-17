# Journal des modifications

## 5.6.0 · 17 décembre 2026 · Restituer la séance

- Synthèse de direction, relevé de décisions et feuilles de route individuelles avec brouillons de courriel.
- Conclusion facultative dans Cellules, incluse après vérification de son anonymat.
- Accès au compte rendu complet et aux courriels des PP depuis la restitution.

## 5.5.0 · 16 décembre 2026 · De la séance au courriel du professeur principal

- **Agir → Communiquer avec les PP** ouvre la dernière séance clôturée. Les raccourcis de l’accueil et de fin de séance donnent accès au même outil. Chaque classe a son brouillon Thunderbird, à relire avant téléchargement individuel ou groupé.
- **Conduire** conserve la saisie en cours dans un brouillon distinct de la décision. Les conflits de modification sont signalés et les brouillons en attente empêchent la clôture.
- **Piloter** présente les demandes à rattacher et les points à revoir. La direction peut contrôler le premier import PRONOTE et alimenter la liste des classes.
- Les étapes du GPDS sont datées. La clôture conserve la classe, le PP et la mesure de chaque décision. Le bilan aide à préparer la rentrée sans reconduire automatiquement les dossiers.

**Déjà utilisateur de VIGIE ?** L’import crée un nouveau document. Il ne met pas à jour votre base. Faites une sauvegarde complète, conservez vos données dans votre espace privé et testez sur une copie. La 5.5 ajoute des tables, des colonnes et des règles d’accès. Remplacer uniquement les composants laisserait votre document incomplet.

## 5.0.1 · 16 décembre 2026 · Un formulaire guidé pour la Cellule de veille

Dans **Enseignants · Mes échanges**, identifiez l’élève, décrivez les faits et précisez, si vous le souhaitez, les aides déjà essayées et vos attentes. Relisez la demande avant de confirmer. Le nom de la Cellule de veille apparaît en toutes lettres. Le fil reste disponible pour les réponses et les compléments.

- **Découverte** permet un essai sur six élèves fictifs.
- **Installation** fournit un modèle vierge pour un espace Grist privé.
- Le guide interactif, les documents à imprimer et la notice intégrée accompagnent cette mise à jour.

**Vous utilisez déjà la 5.0.0 ?** Le formulaire peut être mis à jour sur une copie sans nouvelle colonne. La release ne modifie pas votre document existant. Les contrôles des profils ont été simulés. Vérifiez les accès avec des comptes distincts avant tout partage.

[Guide interactif](https://julientexier86.github.io/repertoire-projets/vigie/) · [Installation et mise à jour](https://github.com/julientexier86/cellule-de-veille-grist/blob/v5.0.1/README.md) · [Notice enseignant](https://github.com/julientexier86/cellule-de-veille-grist/blob/v5.0.1/docs/formulaire-enseignant.md)

## VIGIE 5.0 · Cellule de veille

- **Installation** contient le modèle vierge. **Découverte** permet un essai sur six élèves fictifs. Importez chaque fichier séparément dans un espace Grist privé.
- Une fiche sans statut peut être enregistrée en brouillon. Le statut reste nécessaire pour clôturer. Un réexamen sans date est prévu à la prochaine cellule. Le compteur applique la même règle.
- Le champ **Décision prise** en gras alimente le brouillon du professeur principal. Relisez le texte et saisissez le destinataire avant tout envoi. La création de tâches est facultative.
- La direction dispose des habilitations. Les enseignants et la cellule GPDS disposent de pages dédiées.

[Guide interactif](https://julientexier86.github.io/repertoire-projets/vigie/) · [Dépôt et sources](https://github.com/julientexier86/cellule-de-veille-grist)

Les contrôles des profils ont été simulés. Vérifiez les accès avec des comptes distincts sur des données fictives avant tout partage. Conservez votre ancien document privé. Le modèle vierge ne migre pas vos dossiers existants.

## Version 2.1 — novembre 2026

- **Intégrer un signalement en un clic** : nouveau widget sur la page « 4 · Signalements ». Choix de la cellule cible, bouton « Intégrer » (ou « Tout intégrer »), création ou complément du suivi de l'élève avec les motifs cochés et le texte du signalement, passage du signalement à « À l'ordre du jour ». Nouvelle colonne `Cellule_integree` dans `Signalements`.
- **Synthèse par classe** pour les professeurs principaux : nouvelle page imprimable, une feuille par classe, limitée aux informations partageables (difficultés repérées, objectif, mesures, prochain point), avec relecture élève par élève avant impression.

## Version 2 — 2026-2027

- Saisie en séance guidée en trois étapes, liste d'élèves triée par priorité, enregistrement enchaîné
- Date de réexamen obligatoire
- Actions créées depuis la fiche élève, avec responsable et échéance
- Tableau de bord : indicateurs clés, listes « à traiter », graphiques
- Calcul des épisodes de veille, alertes de durée et de réexamen
- Signalements des enseignants et formulaire
- Règles d'accès masquant les champs sensibles aux lecteurs
- Compte rendu de séance, fiche élève, échéances et bilan annuel imprimables
- Archivage du bilan annuel (`BilansAnnuels`)
- Mode d'emploi intégré et bouton d'initialisation des référentiels
- Gabarit d'import des élèves
