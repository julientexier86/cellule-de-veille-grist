# Cellule de veille — modèle Grist pour EPLE

## VIGIE 4.1 · 13 décembre 2026

[Télécharger le modèle vierge](modele/VIGIE-4.1.grist?raw=true) · [Consulter les huit widgets](vigie-4.1/widgets)

Importez le fichier dans un espace Grist privé. Vérifiez les règles d’accès et les paramètres de l’année, puis faites un essai avec des élèves fictifs avant toute utilisation. Cette archive provient de la version de test 4.1. Elle ne contient ni dossiers élèves ni historique de saisie. Les fonctions génériques des personnels et les motifs sont préremplis. Les extensions GPDS et l’espace enseignant séparé ne sont pas inclus dans cette édition.

## Version 2 et documentation historique

> Un modèle [Grist](https://www.getgrist.com) clé en main pour piloter la **cellule de veille** d'un collège ou d'un lycée : repérer les élèves à examiner, conduire la séance, décider, suivre les actions, mesurer les effets et produire les comptes rendus.

![Licence AGPL-3.0](https://img.shields.io/badge/licence-AGPL--3.0-blue)
![Grist](https://img.shields.io/badge/Grist-modèle%20.grist-orange)
![Statut](https://img.shields.io/badge/statut-version%202%20(2026--2027)-green)

Conçu et utilisé au collège Jean Jaurès de Gençay (Vienne, académie de Poitiers) par un personnel de direction, puis généralisé en **modèle vierge** réutilisable par d'autres établissements.

**Ce dépôt ne contient aucune donnée d'élève.** Le modèle est vide ; le dossier `demo/` ne contient que des noms fictifs.

---

## Sommaire

1. [À quoi ça sert](#1-à-quoi-ça-sert)
2. [Ce que fait l'outil](#2-ce-que-fait-loutil)
3. [Démarrage rapide (15 minutes)](#3-démarrage-rapide-15-minutes)
4. [Conduire une séance](#4-conduire-une-séance)
5. [Les pages du document](#5-les-pages-du-document)
6. [Le formulaire de signalement destiné aux enseignants](#6-le-formulaire-de-signalement-destiné-aux-enseignants)
7. [Confidentialité, droits d'accès et RGPD](#7-confidentialité-droits-daccès-et-rgpd)
8. [Changement d'année scolaire](#8-changement-dannée-scolaire)
9. [Modèle de données](#9-modèle-de-données)
10. [Les widgets personnalisés (code)](#10-les-widgets-personnalisés-code)
11. [Personnaliser sans casser](#11-personnaliser-sans-casser)
12. [Limites connues et points non vérifiés](#12-limites-connues-et-points-non-vérifiés)
13. [Dépannage](#13-dépannage)
14. [Organisation du dépôt](#14-organisation-du-dépôt)
15. [Contribuer](#15-contribuer)
16. [Licence et auteur](#16-licence-et-auteur)

---

## 1. À quoi ça sert

Une cellule de veille réunit régulièrement (en général toutes les 3 à 6 semaines) la direction, la vie scolaire, les personnels sociaux et de santé, la psychologue de l'Éducation nationale et les professeurs principaux pour examiner la situation d'élèves repérés comme fragiles : difficultés scolaires, absentéisme, comportement, situation personnelle.

Le même schéma de problèmes revient dans beaucoup d'établissements :

- les listes d'élèves vivent dans des tableurs ou des documents dispersés ;
- on ne sait plus **depuis combien de temps** un élève est « en veille » ;
- les décisions prises ne sont pas **réexaminées à date** ;
- les actions décidées n'ont ni responsable ni échéance, et personne ne les relance ;
- le compte rendu est refait à la main après chaque séance ;
- les informations sensibles circulent trop largement.

Ce modèle répond à ces cinq points : **une base unique**, des **alertes automatiques**, une **saisie guidée en séance**, des **comptes rendus générés** et des **droits d'accès** qui masquent les champs sensibles aux simples lecteurs.

Il est volontairement **simple à reprendre** : tout tient dans un seul document Grist, sans serveur à installer.

## 2. Ce que fait l'outil

| Besoin | Fonction |
|---|---|
| Préparer la séance | Page « Ordre du jour » : élèves à examiner, triés par priorité, avec la raison (signalement en attente, veille trop longue, réexamen échu ou proche) |
| Conduire la séance | Page « Saisie en séance » : liste à gauche, fiche élève à droite en 3 étapes (faire le bilan, décider, organiser), bouton « Enregistrer et passer au suivant » |
| Ne rien oublier | Date de réexamen **obligatoire** à chaque décision (sauf levée de veille) ; actions avec responsable et échéance |
| Alerter | Veilles dépassant un seuil de jours, réexamens échus ou à moins de N jours, actions en retard : mis en évidence en couleur et sur le tableau de bord |
| Piloter | Tableau de bord : indicateurs clés, listes « à traiter », graphiques (flux par séance, motifs, niveaux) |
| Retrouver l'historique | Page « Fiche élève » : tous les suivis, actions et signalements d'un élève, imprimable |
| Rendre compte | « Compte rendu de séance » et « Échéances à imprimer » : versions imprimables (PDF) |
| Faire le bilan | « Bilan annuel » : chiffres clés de l'année, archivage et comparaison d'une année à l'autre |
| Recueillir les signalements | Formulaire destiné aux enseignants alimentant la table Signalements ; bouton « Intégrer à la cellule » pour les verser en un clic dans le suivi d'une séance |
| Informer les professeurs principaux | Page « Synthèse par classe » : une feuille imprimable par classe, limitée aux informations partageables |
| Protéger | Règles d'accès : les lecteurs ne voient pas les champs sensibles |

## 3. Démarrage rapide (15 minutes)

### Prérequis

- Un compte Grist (par exemple sur l'instance de l'Éducation nationale, ou sur toute autre instance Grist) avec le droit de créer des documents.
- Le fichier [`modele/Modele-Cellule-de-veille-V2.grist`](modele/Modele-Cellule-de-veille-V2.grist) de ce dépôt.
- La liste de vos élèves (classe, nom, prénom, professeur principal), par exemple exportée de Pronote.

### Étapes

1. **Importer le modèle** : dans Grist, bouton « Ajouter nouveau » → « Importer un document », puis choisir le fichier `.grist`. Travaillez toujours dans cette copie ; gardez le fichier d'origine comme modèle vierge.
2. **Initialiser les référentiels** : ouvrir la page « 0 · Mode d'emploi » et cliquer sur **« Initialiser les référentiels »**. Cela crée les paramètres par défaut, la ligne des indicateurs, les six motifs de repérage et des fonctions génériques. Le bouton ne crée que ce qui manque et peut être relancé sans risque.
3. **Régler les paramètres** (page « Paramètres et référentiels ») : année scolaire, délai d'alerte avant un réexamen (14 jours par défaut) et seuil de durée à partir duquel une veille est jugée trop longue (60 jours par défaut).
4. **Renseigner les personnels** (page enfant « Personnels ») : remplacer les fonctions génériques par les noms réels des membres de la cellule et des professeurs principaux.
5. **Importer les élèves** (page « Base élèves ») : menu « Ajouter » → « Importer depuis un fichier ». Colonnes attendues : `Nom2`, `Prenom2`, `Classe`, `Prof_principal`, éventuellement `Naissance` et `Sexe`. Un gabarit Excel prêt à remplir est fourni : [`modele/gabarit-import-eleves.xlsx`](modele/gabarit-import-eleves.xlsx). Un fichier d'exemple fictif est dans [`demo/eleves-fictifs.csv`](demo/eleves-fictifs.csv).
6. **Régler les droits** : inviter les membres de la cellule en « Éditeur », les autres personnes autorisées en « Lecteur ». **Vérifier avec un compte Lecteur** que les champs sensibles sont masqués (voir [section 7](#7-confidentialité-droits-daccès-et-rgpd)).
7. **Lancer la première séance** : page « 1 · Saisie en séance » → « Nouvelle cellule ».

> Pour tester l'outil sans aucune donnée réelle : importez d'abord `demo/eleves-fictifs.csv` dans une **copie** du modèle, puis saisissez quelques suivis fictifs.

## 4. Conduire une séance

### Avant la séance

- Ouvrir **« 3 · Ordre du jour »** : liste des élèves à examiner, triés par priorité.
- Ouvrir **« 2 · Tableau de bord »** et **« Échéances à imprimer »** : veilles trop longues, réexamens échus ou à venir, actions en retard.
- Imprimer au besoin la page « Échéances à imprimer » pour la distribuer.

### Pendant la séance

Page **« 1 · Saisie en séance »**.

1. **Créer la séance** : bouton « Nouvelle cellule » (date, niveaux concernés, présents, excusés). « Modifier la cellule » permet de corriger les présents après coup.
2. **Choisir un élève** dans la liste de gauche. La liste est triée par priorité :
   1. signalement d'un enseignant en attente ;
   2. veille dépassant le seuil de durée ;
   3. réexamen échu ;
   4. réexamen proche ;
   5. autres élèves à examiner, puis élèves en veille sans date de réexamen.

   Chaque élève affiche la **raison** de son passage. Le champ « Ajouter un autre élève » permet d'en examiner un qui n'est pas dans la liste.
3. **La fiche en trois étapes** :
   - **1 · Faire le bilan** : la décision précédente a-t-elle été réalisée (oui, partiellement, non, sans objet) ; bilan et effet constaté ; motifs de repérage ; observations.
   - **2 · Décider** : statut (*À suivre*, *Suivi en cours*, *Amélioration*, *Levée de veille*) ; objectif mesurable ; action décidée ; responsable ; **date de réexamen** (obligatoire sauf levée de veille) ; critère de levée.
   - **3 · Organiser** : contact avec la famille, accompagnement pédagogique en place, signalement d'absentéisme, et **actions à engager** (créées dans la table Actions, liées au suivi, avec responsable et échéance).
4. **Enregistrer et passer au suivant** enchaîne les élèves. Les signalements en attente de l'élève passent automatiquement au statut « Traité ».

### Après la séance

- **« 5 · Compte rendu de séance »** → bloc « Version imprimable » → choisir la séance → « Imprimer / Enregistrer en PDF ». La case « Inclure les observations (confidentiel) » est décochée par défaut pour que le document puisse être diffusé.
- **« Fiche élève »** : pour préparer un entretien avec une famille ou un conseil de classe.

## 5. Les pages du document

| Page | Rôle |
|---|---|
| **0 · Mode d'emploi** | Mode d'emploi intégré, bouton d'initialisation des référentiels |
| **1 · Saisie en séance** | Conduite de la séance (widget personnalisé) |
| **2 · Tableau de bord** | Indicateurs clés, listes « à traiter », graphiques |
| **3 · Ordre du jour** | Élèves à examiner, raison, dernier statut, réexamen prévu |
| **Échéances à imprimer** | Réexamens, actions et veilles trop longues, à 7, 14, 30 ou 60 jours, imprimable |
| **4 · Signalements** | Signalements des enseignants, avec le bouton « Intégrer à la cellule » ; sous-page « Formulaire de signalement » |
| **Synthèse par classe (professeurs principaux)** | Une feuille par classe (élèves en veille, difficultés, objectif, mesures, prochain point), relecture avant impression |
| **5 · Compte rendu de séance** | Consultation d'une séance et version imprimable |
| **Tous les suivis** | Tableau compact de tous les suivis : Élève et Classe figés, motifs regroupés, filtres épinglés (séance, statut, classe, responsable), couleurs par statut |
| **Actions** | Suivi des actions décidées, mise en évidence des retards |
| **Charge par responsable** | Répartition des actions par personne |
| **Élèves en veille** | Élèves actuellement en veille, durée, réexamen prévu |
| **Base élèves** | Table des élèves |
| **Fiche élève** | Historique complet d'un élève, imprimable |
| **Bilan annuel** | Chiffres clés, comparaison avec les années archivées |
| **Paramètres et référentiels** | Paramètres, motifs, personnels, vues d'origine conservées, bilans archivés |

Les vues « d'origine » (Séance, Saisie, Décisions — explication du taux, Suivis — données brutes) sont conservées pour le dépannage et les utilisateurs qui préfèrent les tableaux Grist classiques.

## 6. Le formulaire de signalement destiné aux enseignants

Le formulaire alimente la table **Signalements** (date, élève, signalé par, motifs, description, statut). Il se trouve sous la page « 4 · Signalements ».

Le détail des manipulations est dans [`docs/formulaire-enseignant.md`](docs/formulaire-enseignant.md). En résumé :

- **Modifier** les questions, le titre, le texte d'introduction, l'ordre des champs et le caractère obligatoire se fait directement dans le mode édition du formulaire Grist.
- **Publier** le formulaire (bouton de publication du formulaire) est indispensable pour que les enseignants puissent l'utiliser. Seul un propriétaire du document peut le faire.
- **Attention à la confidentialité** : le champ « Élève » est une liste qui reprend les élèves de la table. Sur un formulaire public, **toute personne ayant le lien peut voir cette liste**. Ne diffusez le lien qu'au personnel et ne le publiez jamais sur un site ouvert. Voir les alternatives dans la documentation.

## 7. Confidentialité, droits d'accès et RGPD

Une cellule de veille manipule des informations **sensibles sur des mineurs** (santé, situation familiale, comportement). Quelques principes à appliquer avant toute mise en service :

- **Rôles Grist** : « Éditeur » pour les membres de la cellule ; « Lecteur » pour les personnes qui ne doivent consulter que l'essentiel.
- **Règles d'accès intégrées au modèle** : pour les lecteurs, les champs *Situation personnelle*, *Observations*, *Contact famille*, *Accompagnement*, *Signalement d'absentéisme* (table Suivis) et la *Description* des signalements sont masqués. **Ces règles n'ont pas été éprouvées avec un vrai compte Lecteur par l'auteur : vérifiez-le vous-même avant la première séance** (invitez un collègue en Lecteur, ouvrez le document avec son compte, contrôlez les pages Suivis et Signalements).
- Les pages imprimables **n'incluent pas les champs confidentiels par défaut**.
- **Ne partagez jamais un lien public** vers un document qui contient des noms d'élèves.
- **Archivage et durée de conservation** : définissez avec votre établissement combien de temps les suivis sont conservés (voir [section 8](#8-changement-dannée-scolaire)). Supprimez ou anonymisez ce qui n'a plus lieu d'être.
- **Cadre réglementaire** : le traitement de données d'élèves relève du RGPD. Rapprochez-vous du délégué à la protection des données de votre académie ou de votre organisme (inscription au registre des traitements, information des familles, base légale). Ce dépôt ne vaut pas avis juridique.

Voir aussi [`docs/confidentialite-rgpd.md`](docs/confidentialite-rgpd.md).

## 8. Changement d'année scolaire

À faire en juin ou début septembre. Détail dans [`docs/changement-annee.md`](docs/changement-annee.md).

1. Page « Bilan annuel » : **imprimer** le bilan puis cliquer sur **« Archiver le bilan de l'année »** (conservé dans la table `BilansAnnuels`).
2. **Dupliquer** le document en archive « Cellule de veille — archive AAAA-AAAA » ; restreindre l'accès aux personnes habilitées.
3. Dans le document de travail, **vider** les tables Suivis, Actions, Signalements, Cellules (pas les colonnes, pas `BilansAnnuels`).
4. Mettre à jour la table **Eleves** (départs, arrivées) avec le gabarit d'import.
5. Mettre à jour **Parametres** (année scolaire) et **Personnels**.
6. Ne **pas** supprimer la ligne unique de la table `Indicateurs`.
7. Contrôler : ouvrir le tableau de bord, créer la première séance, saisir un élève.

## 9. Modèle de données

Tables principales :

| Table | Contenu |
|---|---|
| `Eleves` | Élèves (nom, prénom, classe, professeur principal) et nombreuses colonnes calculées : dernier suivi, en veille, jours en veille, réexamen prévu, alerte de durée, raison de passage à l'ordre du jour… |
| `Cellules` | Les séances (numéro, date, niveaux, présents, excusés, année) |
| `Suivis` | Un suivi = un élève examiné lors d'une séance : statut, bilan, objectif, action, responsable, réexamen, motifs, champs confidentiels |
| `Actions` | Actions décidées : description, responsable, échéance, statut, retard calculé |
| `Signalements` | Signalements des enseignants |
| `Personnels` | Membres de la cellule et professeurs principaux |
| `Parametres` | Année, statuts de levée et d'amélioration, délais d'alerte |
| `Motifs` | Motifs de repérage |
| `Indicateurs` | Ligne unique alimentant les tuiles du tableau de bord |
| `BilansAnnuels` | Bilans archivés d'une année sur l'autre |

La description complète des colonnes et des formules est dans [`docs/modele-de-donnees.md`](docs/modele-de-donnees.md).

**Règle de calcul des épisodes de veille** : un élève est « en veille » quand son dernier suivi n'a pas le statut de levée. Un élève peut sortir puis rentrer en veille : le modèle compte des **épisodes** et mesure la durée de l'épisode en cours à partir de sa première inscription après la dernière levée.

## 10. Les widgets personnalisés (code)

Huit pages utilisent un **widget personnalisé** Grist (HTML et JavaScript sans dépendance externe). Leur code source est fourni lisible dans [`widgets/`](widgets/) ; il est aussi intégré dans le fichier `.grist`.

| Dossier | Rôle | Accès Grist demandé |
|---|---|---|
| `widgets/saisie-en-seance` | Conduite de la séance, création des séances, des suivis et des actions | complet (lecture et écriture) |
| `widgets/compte-rendu-imprimable` | Compte rendu d'une séance, impression | complet (lecture) |
| `widgets/fiche-eleve` | Historique d'un élève, impression | complet (lecture) |
| `widgets/echeances-a-imprimer` | Échéances, impression | complet (lecture) |
| `widgets/integrer-signalements` | Intégration des signalements dans une cellule | complet (lecture et écriture) |
| `widgets/synthese-par-classe` | Synthèse imprimable pour les professeurs principaux | complet (lecture) |
| `widgets/bilan-annuel` | Bilan, archivage dans `BilansAnnuels` | complet (lecture et écriture sur `BilansAnnuels`) |
| `widgets/mode-d-emploi` | Mode d'emploi, initialisation des référentiels | complet (écriture sur les référentiels uniquement) |

Principes de conception :

- **Aucun appel réseau** : les widgets ne communiquent qu'avec l'API du document Grist dans lequel ils sont intégrés.
- **Aucune bibliothèque externe** : un seul fichier JavaScript et un fichier HTML par widget.
- **Impression** : le widget ouvre une fenêtre contenant le document mis en page (A4 paysage) et déclenche l'impression ; l'utilisateur choisit « Enregistrer au format PDF ». Si le navigateur bloque la fenêtre, autoriser les fenêtres surgissantes pour le site Grist.
- Les widgets sont écrits avec le **constructeur de widget personnalisé** (« Custom widget builder ») proposé par la suite des widgets Grist : le code est stocké dans les options du widget. Pour modifier un widget, ouvrir sa configuration et son éditeur de code depuis le panneau de droite de la section concernée ; les intitulés exacts dépendent de la version de Grist.

Détails techniques dans [`docs/architecture-widgets.md`](docs/architecture-widgets.md).

## 11. Personnaliser sans casser

- **Ne pas renommer** une colonne via son libellé : certains identifiants servent aux formules.
- **Ne pas modifier** les colonnes de nature « formule » (voir `docs/modele-de-donnees.md`).
- **Statuts** (*À suivre*, *Suivi en cours*, *Amélioration*, *Levée de veille*) : liés aux formules. Si vous les renommez, mettez à jour la table `Parametres`.
- **Motifs de repérage** : les six cases à cocher de la fiche correspondent à six colonnes booléennes de la table `Suivis`. Ajouter ou retirer un motif suppose de modifier aussi le widget « Saisie en séance ».
- Pour tout ajout important, **travailler d'abord sur une copie**.

## 12. Limites connues et points non vérifiés

Par honnêteté envers les futurs utilisateurs :

- **Règles d'accès non éprouvées** avec un vrai compte Lecteur (voir section 7).
- **Impression** : la mise en page et l'ouverture de la fenêtre ont été vérifiées à l'écran, mais la boîte de dialogue d'impression du navigateur n'a pas été déclenchée lors des essais.
- **Formulaire enseignant** : la procédure de modification décrite repose sur le fonctionnement général des formulaires Grist ; les libellés des boutons peuvent varier selon la version.
- **Fichier `.grist` préparé hors de Grist** : pour ne contenir ni donnée ni historique de modification, le fichier a été nettoyé avant publication (historique d'actions vidé, base compactée) ; l'import de ce fichier précis dans une instance Grist n'a pas pu être testé par l'auteur avant la publication. Si l'import échoue ou si le document est incomplet, ouvrez un ticket.
- **Compatibilité** : modèle construit et essayé sur l'instance Grist de la suite numérique de l'État. Le comportement sur une autre version de Grist n'a pas été testé.
- **Données fictives de démonstration** : seule la liste d'élèves fictifs est fournie, pas de séance de démonstration complète.
- **Évolution du schéma** : si vous modifiez les tables, vous devrez adapter les widgets en conséquence.

## 13. Dépannage

| Symptôme | Piste |
|---|---|
| Le tableau de bord est vide ou les tuiles affichent 0 | Les référentiels ne sont pas initialisés : page 0 → « Initialiser les référentiels » |
| La page « Saisie en séance » affiche « Aucun élève » | Importer d'abord la liste dans « Base élèves » |
| Une liste est vide alors qu'il y a des suivis | Vérifier que la ligne unique de `Indicateurs` et la ligne de `Parametres` existent |
| Des cellules affichent des numéros à la place de noms | Colonne de référence sans colonne d'affichage : vérifier la configuration de la colonne dans la table |
| L'impression ne s'ouvre pas | Autoriser les fenêtres surgissantes pour le site Grist |
| Un widget affiche une erreur | Ouvrir la console du navigateur (F12) ; vérifier qu'aucune colonne n'a été renommée |
| Les formules affichent des erreurs après modification | Annuler la modification (historique Grist) ; ne pas renommer les colonnes par leur libellé |

Plus de détails dans [`docs/depannage.md`](docs/depannage.md).

## 14. Organisation du dépôt

```
.
├── README.md                      ← ce fichier
├── LICENSE                        ← GNU AGPL-3.0
├── CHANGELOG.md
├── CONTRIBUTING.md
├── modele/
│   ├── Modele-Cellule-de-veille-V2.grist   ← le modèle vierge (à importer dans Grist)
│   └── gabarit-import-eleves.xlsx          ← gabarit d'import des élèves
├── demo/
│   └── eleves-fictifs.csv         ← 20 élèves fictifs pour essayer l'outil
├── docs/
│   ├── guide-utilisation.md
│   ├── formulaire-enseignant.md
│   ├── changement-annee.md
│   ├── confidentialite-rgpd.md
│   ├── modele-de-donnees.md
│   ├── architecture-widgets.md
│   └── depannage.md
└── widgets/                       ← sources lisibles des six widgets
    ├── saisie-en-seance/
    ├── compte-rendu-imprimable/
    ├── fiche-eleve/
    ├── echeances-a-imprimer/
    ├── integrer-signalements/
    ├── synthese-par-classe/
    ├── bilan-annuel/
    └── mode-d-emploi/
```

## 15. Contribuer

Les retours d'établissements sont les bienvenus : anomalies, suggestions, adaptations (lycées, LP, EREA), traductions des libellés. Voir [`CONTRIBUTING.md`](CONTRIBUTING.md).

**Règle absolue** : ne publiez jamais de capture d'écran ou de fichier contenant des données réelles d'élèves, ni dans une demande de modification, ni dans une discussion.

## 16. Licence et auteur

Copyright © 2026 Julien Texier, collège Jean Jaurès de Gençay.

Ce projet est distribué sous licence **GNU Affero General Public License v3.0** (AGPL-3.0). Vous pouvez l'utiliser, l'étudier, le modifier et le redistribuer ; si vous diffusez une version modifiée ou la mettez à disposition via un service en ligne, vous devez en publier le code sous la même licence. Voir le fichier [`LICENSE`](LICENSE).

Projet publié dans l'esprit des communs numériques de l'éducation. Réalisé avec l'assistance de Claude (Anthropic) pour la conception, la programmation et la documentation.
