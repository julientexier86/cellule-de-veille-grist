# VIGIE 5.0.1 · Cellule de veille

VIGIE aide les collèges à recueillir les observations des enseignants, préparer les réunions de la Cellule de veille et suivre les décisions prises pour chaque élève. Il fonctionne dans Grist. Les dix modules sont intégrés aux fichiers proposés ici.

**[Ouvrir le guide interactif](https://julientexier86.github.io/repertoire-projets/vigie/)** · [Consulter la release 5.0.1](https://github.com/julientexier86/cellule-de-veille-grist/releases/tag/v5.0.1)

## Par où commencer ?

| Votre besoin | Ressource |
| --- | --- |
| Découvrir VIGIE avec six élèves fictifs | [Télécharger Découverte](https://github.com/julientexier86/cellule-de-veille-grist/releases/download/v5.0.1/VIGIE-5.0.1-Decouverte.grist) |
| Installer VIGIE dans votre établissement | [Télécharger le modèle vierge (.grist)](https://github.com/julientexier86/cellule-de-veille-grist/releases/download/v5.0.1/VIGIE-5.0.1-Installation.grist) |
| Signaler une situation ou lire une réponse | [Mode d’emploi enseignant](docs/formulaire-enseignant.md) |
| Préparer la liste des élèves | [Gabarit Excel](modele/gabarit-import-eleves.xlsx) |
| Imprimer le guide ou préparer une réunion | [Guide complet · 14 pages](docs/VIGIE-Guide.pdf) · [Fiche de séance · 1 page](docs/VIGIE-Fiche-seance.pdf) |

**Vous rejoignez une équipe déjà équipée ?** Demandez à la direction le lien privé du collège. Vous n’avez aucun fichier à importer. Le dépôt GitHub est public et ne reçoit aucun signalement.

## Ce qui change dans la version 5.0.1

Le formulaire **Signaler une situation à la Cellule de veille** guide l’enseignant en trois étapes. Il peut préciser les faits, les aides déjà tentées et la réponse attendue. Une fenêtre permet de relire la demande et de revenir à la saisie avant de confirmer. Le nom de la Cellule de veille apparaît en toutes lettres dans le formulaire.

## Première installation

1. Téléchargez **Découverte**. Connectez-vous à [Grist](https://grist.numerique.gouv.fr/) puis ouvrez un espace privé.
2. Cliquez sur **Importer un fichier** et sélectionnez le fichier portant l’extension `.grist`. Ouvrez **Accueil**, puis **03 Conduire** pour parcourir la séance fictive. Le guide propose un exercice à la page 6.
3. Testez les accès décrits ci-dessous. Les adresses de démonstration sont fictives. Utilisez des comptes de test distincts.
4. Importez séparément **Installation** dans un espace privé. Ce modèle contient les réglages de départ, six motifs et sept fonctions génériques. Les tables des élèves, suivis, séances, actions, habilitations et échanges sont vides.
5. Dans **Paramètres et référentiels**, vérifiez l’année scolaire et les seuils d’alerte. Adaptez **Personnels** et configurez les accès du nouveau document.
6. Dans **Base élèves**, importez une extraction autorisée. Associez les colonnes aux champs existants et contrôlez l’aperçu avant validation. Vérifiez quelques élèves, leur classe et leur professeur principal après l’import.

| Colonne d’origine | Champ de destination |
| --- | --- |
| Nom | `Nom2` |
| Prénom | `Prenom2` |
| Classe | `Classe` |
| Professeur principal | `Prof_principal` |
| Date de naissance et sexe, uniquement si nécessaires | `Naissance` et `Sexe` |

## Accès et confidentialité

Gardez le partage public désactivé. Vérifiez les droits hérités de l’espace et les invitations existantes. Réservez la propriété du document aux administrateurs autorisés.

| Profil | Point d’entrée | Accès à vérifier |
| --- | --- | --- |
| Direction | **Direction · Habilitations** | Administration du document et des accès |
| Groupe de prévention du décrochage scolaire (GPDS) | **Cellule · GPDS** | Traitement des demandes, suivi interne et réponses |
| Enseignant | **Enseignants · Mes échanges** | Ses propres demandes et réponses |
| Lecteur ou éditeur sans profil | Contrôle avec un compte distinct | Aucun dossier individuel visible |

Dans **Direction · Habilitations**, inscrivez une seule fois l’adresse exacte du compte Grist. Sélectionnez **Enseignant** ou **GPDS** et vérifiez la mention **OK**. Invitez ensuite la personne comme éditeur du document. L’habilitation et l’invitation sont deux opérations distinctes.

Avant toute diffusion, faites un essai sur données fictives avec deux enseignants, un membre du GPDS, un éditeur sans profil et un lecteur. Vérifiez les pages, les tables sources et les impressions. Chaque enseignant doit retrouver uniquement ses échanges. Contrôlez aussi qu’une note interne reste invisible aux enseignants. Si un accès dépasse le périmètre prévu, retirez le partage et vérifiez les règles.

Pour retirer un accès, supprimez l’invitation et l’habilitation, puis vérifiez les droits hérités. Ne déposez jamais de fichier renseigné, d’export nominatif ni de capture d’élève dans ce dépôt ou dans un ticket GitHub.

## Du signalement à la réunion

1. **Enseignant** — Ouvrez **Enseignants · Mes échanges**. Indiquez l’élève, la classe, votre adresse Grist et les faits observés. Le motif, les aides et vos attentes sont facultatifs. Cliquez sur **Relire et transmettre à la Cellule de veille**. Pour une urgence, contactez directement la direction.
2. **Cellule** — Dans **Cellule · GPDS**, vérifiez le rattachement à l’élève et à sa classe. Choisissez un référent et une échéance. Enregistrez, puis ouvrez **4 · Signalements** pour intégrer la demande à la réunion souhaitée.
3. **Retour à l’enseignant** — Séparez la note interne de la réponse pédagogique. L’enseignant peut consulter le fil et choisir **Donner des nouvelles** sans créer une seconde demande.

## Les six espaces de l’accueil

| Espace | Usage |
| --- | --- |
| 01 Piloter | Repérer les situations prioritaires et les retards |
| 02 Préparer | Construire l’ordre du jour et vérifier les réexamens |
| 03 Conduire | Créer une séance, renseigner la date et les présences, saisir les décisions |
| 04 Agir | Attribuer les tâches et suivre leurs échéances |
| 05 Suivre | Relire le parcours de l’élève et les effets des mesures |
| 06 Évaluer | Préparer et archiver le bilan annuel |

### Enregistrer et clôturer

Dans **03 Conduire**, choisissez la séance et cliquez sur **Démarrer**. Sans statut, **Enregistrer le brouillon** conserve la saisie. Un brouillon reste à compléter avant la clôture.

À l’étape **2 · Décider**, le champ en gras **Décision prise** fournit la mesure reprise dans le courriel au professeur principal (PP). Gardez les observations internes dans le bilan. Une tâche est facultative. Pour en créer une, renseignez la description, le responsable et l’échéance.

Choisissez un statut par fiche. Pour un suivi actif, une date de réexamen vide signifie « à la prochaine cellule ». Si vous précisez une date, elle doit être égale ou postérieure à la séance. Vérifiez le compteur, enregistrez la dernière fiche, cliquez sur **Clôturer** et attendez la mention **Clôturée**.

### Préparer le retour au PP

Dans la synthèse par classe, choisissez la séance clôturée et la classe. Vérifiez les élèves sélectionnés et relisez chaque mesure. Utilisez **Préparer le fichier Thunderbird (.eml)** si ce canal est autorisé par votre établissement. Ouvrez le fichier, saisissez l’adresse professionnelle du seul destinataire concerné et contrôlez le contenu avant envoi. VIGIE n’envoie aucun courriel automatiquement.

## Mettre à jour un document existant

Une nouvelle release ne modifie pas les documents déjà importés. Sauvegardez votre document complet dans un emplacement privé avant toute intervention. Conservez l’original jusqu’à la fin des vérifications.

**Depuis la 5.0.0**, vous pouvez reprendre uniquement le formulaire sur une copie de votre document. Aucune nouvelle colonne n’est requise.

1. Sur la copie, ouvrez **Enseignants · Mes échanges**, puis le menu **⋯ → Ouvrir la configuration** de la vue.
2. Remplacez le contenu des onglets HTML et JavaScript par les sources [HTML](vigie-5.0/widgets/enseignants/widget.html) et [JavaScript](vigie-5.0/widgets/enseignants/widget.js) de la version Installation. Copiez le contenu brut de chaque fichier.
3. Sélectionnez **Preview**, vérifiez le titre et les trois étapes, puis **Enregistrer**. Rechargez la page.
4. Vérifiez les échanges existants et les habilitations. Faites les essais de transmission sur une copie fictive. Ce remplacement ciblé actualise seulement le formulaire.

**Depuis une version antérieure**, le modèle vierge ne transfère pas automatiquement les élèves, les historiques ou les droits. Préparez une migration sur copie, comparez les effectifs et les décisions, puis testez les accès avant de basculer.

## Dépannage

| Difficulté | Vérification |
| --- | --- |
| Le guide affiche du code | Utilisez le [guide en ligne](https://julientexier86.github.io/repertoire-projets/vigie/). |
| Le dépôt du signalement échoue | Vérifiez les champs obligatoires, l’adresse du compte connecté et son habilitation. Avant de recommencer, recherchez la demande dans le fil. |
| La demande manque à l’ordre du jour | Vérifiez le rattachement dans le GPDS et l’intégration à la bonne séance. |
| La clôture est bloquée | Recherchez les brouillons sans statut, les doublons et les dates antérieures à la séance. |
| La synthèse reprend la réunion précédente | Vérifiez la clôture, actualisez la synthèse et contrôlez la séance sélectionnée. |

## Sources et versions

Les [dix modules intégrés](vigie-5.0/widgets) couvrent l’accueil, le mode d’emploi, les signalements, la fiche élève, les échéances, le compte rendu, la synthèse par classe, le bilan, les enseignants et le GPDS. Le dossier `vigie-5.0` regroupe les sources de la branche 5.0.x. Les fichiers de la release sont accompagnés de leurs [empreintes SHA-256](vigie-5.0/SHA256SUMS.txt).

[Journal des modifications](CHANGELOG.md) · [Toutes les versions](https://github.com/julientexier86/cellule-de-veille-grist/releases) · [Contribuer](CONTRIBUTING.md)

Conçu au collège Jean Jaurès de Gençay, académie de Poitiers. Licence [GNU AGPL v3](LICENSE).
