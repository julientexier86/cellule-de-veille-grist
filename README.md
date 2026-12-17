# VIGIE 5.6.0 · Cellule de veille

VIGIE aide les collèges à recueillir les observations des enseignants, préparer les réunions de la Cellule de veille et suivre les décisions prises pour chaque élève. Il fonctionne dans Grist. Les dix modules sont intégrés aux fichiers proposés ici.

**[Ouvrir le guide interactif](https://julientexier86.github.io/repertoire-projets/vigie/)** · [Consulter la release 5.6.0](https://github.com/julientexier86/cellule-de-veille-grist/releases/tag/v5.6.0)

## Par où commencer ?

| Votre besoin | Ressource |
| --- | --- |
| Découvrir VIGIE avec six élèves fictifs | [Télécharger Découverte](https://github.com/julientexier86/cellule-de-veille-grist/releases/download/v5.6.0/VIGIE-5.6.0-Decouverte.grist) |
| Installer VIGIE dans votre établissement | [Télécharger le modèle vierge (.grist)](https://github.com/julientexier86/cellule-de-veille-grist/releases/download/v5.6.0/VIGIE-5.6.0-Installation.grist) |
| Signaler une situation ou lire une réponse | [Mode d’emploi enseignant](docs/formulaire-enseignant.md) |
| Préparer la liste des élèves | [Gabarit Excel](modele/gabarit-import-eleves.xlsx) |
| Imprimer le guide ou préparer une réunion | [Guide complet · 14 pages](docs/VIGIE-Guide.pdf) · [Fiche de séance · 1 page](docs/VIGIE-Fiche-seance.pdf) |

**Vous rejoignez une équipe déjà équipée ?** Demandez à la direction le lien privé du collège. Vous n’avez aucun fichier à importer. Le dépôt GitHub est public et ne reçoit aucun signalement.

## Restituer la séance

Après la clôture, ouvrez **Restituer la séance** depuis l’accueil ou le menu de gauche. Vérifiez la date en haut de page. La dernière séance clôturée est sélectionnée par défaut.

| Destinataire | Document | Points à vérifier |
| --- | --- | --- |
| Direction | Synthèse non nominative | Situations examinées, veilles maintenues ou levées, actions ouvertes et points à reprendre |
| Membres habilités de la cellule | Relevé de décisions | Élève, classe, décision, responsable du suivi et réexamen |
| Responsable d’action | Feuille de route | Uniquement ses actions ouvertes, les échéances et le prochain point |
| Professeur principal | Communiquer avec les PP | Séance, classe et mesures à transmettre |
| Membres habilités de la cellule | Compte rendu complet | Les observations confidentielles sont exclues par défaut |

La synthèse reprend les décisions de la séance et l’avancement des actions au jour de la consultation. Cliquez sur **Actualiser** pour relire les données. Pour conserver un état daté, utilisez **Imprimer / PDF** et rangez le fichier dans l’espace privé de l’établissement.

La **conclusion** est facultative et limitée à 350 caractères. Enregistrez-la sans nom ni détail identifiant. Après relecture, cochez la case pour l’inclure dans la synthèse.

Dans **Feuille de route**, choisissez un responsable, relisez ses actions et téléchargez le brouillon `.eml`. Complétez et vérifiez le destinataire dans votre messagerie. Aucun message n’est envoyé automatiquement.

## Préparer, conduire et suivre la séance

- **Agir → Communiquer avec les PP** ouvre la dernière séance clôturée. Les raccourcis de l’accueil et de fin de séance donnent accès au même outil. Chaque classe a son brouillon Thunderbird, à relire avant téléchargement individuel ou groupé.
- **Conduire** conserve la saisie en cours dans un brouillon distinct de la décision. Les conflits de modification sont signalés et les brouillons en attente empêchent la clôture.
- **Piloter** présente les demandes à rattacher et les points à revoir. La direction peut contrôler le premier import PRONOTE et alimenter la liste des classes.
- Les étapes du GPDS sont datées. La clôture conserve la classe, le PP et la mesure de chaque décision. Le bilan aide à préparer la rentrée sans reconduire automatiquement les dossiers.

## Première installation

1. Téléchargez **Découverte**. Connectez-vous à [Grist](https://grist.numerique.gouv.fr/) puis ouvrez un espace privé.
2. Cliquez sur **Ajouter → Importer un document** et sélectionnez le fichier portant l’extension `.grist`. Ouvrez **Accueil**, puis **03 Conduire** pour parcourir la séance fictive. Le guide propose un exercice à la page 6.
3. Testez les accès décrits ci-dessous. Les adresses de démonstration sont fictives. Utilisez des comptes de test distincts.
4. Importez séparément **Installation** dans un espace privé. Ce modèle contient les réglages de départ, six motifs et sept fonctions génériques. Les tables des élèves, suivis, séances, actions, habilitations et échanges sont vides.
5. Dans **Paramètres et référentiels**, vérifiez l’année scolaire et les seuils d’alerte. Adaptez **Personnels** et configurez les accès du nouveau document.
6. Dans **Accueil**, dépliez les étapes puis **Direction · Importer depuis PRONOTE et préparer les classes**. Collez les colonnes Nom, Prénom, Classe et PP avec leurs en-têtes ou sélectionnez un CSV. Contrôlez l’aperçu, les homonymes et les effectifs. L’import initial exige une base vide et la confirmation des contrôles d’accès.
7. Si la liste est déjà dans **Base élèves**, ajoutez uniquement les classes manquantes. Contrôlez **Classes** avant d’ouvrir le formulaire aux enseignants. Pour l’import standard de Grist, utilisez les correspondances ci-dessous.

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
| 04 Agir | Attribuer les tâches, suivre les échéances et communiquer avec les PP |
| 05 Suivre | Relire le parcours de l’élève et les effets des mesures |
| 06 Évaluer | Préparer et archiver le bilan annuel |

### Enregistrer et clôturer

Dans **03 Conduire**, choisissez la séance et cliquez sur **Démarrer**. Attendez la confirmation de sauvegarde du brouillon avant de changer de fiche. En cas de conflit, conservez votre texte et rechargez la fiche avant de reprendre. Enregistrez la décision ou abandonnez explicitement le brouillon avant de clôturer.

À l’étape **2 · Décider**, le champ en gras **Décision prise** fournit la mesure reprise dans le courriel au professeur principal (PP). Gardez les observations internes dans le bilan. Une tâche est facultative. Pour en créer une, renseignez la description, le responsable et l’échéance.

Choisissez un statut par fiche. Pour un suivi actif, une date de réexamen vide signifie « à la prochaine cellule ». Si vous précisez une date, elle doit être égale ou postérieure à la séance. Vérifiez le compteur, enregistrez la dernière fiche, cliquez sur **Clôturer** et attendez la mention **Clôturée**.

### Préparer le retour au PP

1. Ouvrez **04 Agir → Communiquer avec les PP**, ou **Préparer les courriels aux PP** depuis l’accueil ou une séance clôturée.
2. Dans **Document**, vérifiez la séance proposée puis sélectionnez la classe. Pour une remise en main propre, choisissez **Fiche papier · suivis en cours**.
3. Vérifiez le PP et la classe, surtout après un changement d’affectation. Cochez les mesures utiles, relisez le texte et confirmez la vérification. La fiche de suivi interne reste dans Grist.
4. Cliquez sur **Préparer le fichier Thunderbird (.eml)** ou **Télécharger les brouillons relus (.zip)**. Décompressez l’archive si nécessaire. Dans Thunderbird, utilisez au besoin **Modifier comme un nouveau message**. Renseignez l’adresse professionnelle du seul PP concerné. Aucun envoi automatique.
5. Utilisez uniquement un canal autorisé par votre établissement et supprimez les copies locales après usage.

## Mettre à jour un document existant

**Passage de la 5.5 à la 5.6** — Sauvegardez le document et travaillez sur une copie privée. Dans **Cellules**, ajoutez une colonne texte dont l’identifiant est `Conclusion`. Renommez la page **Réunions** en **Restituer la séance**. Dans le créateur de widgets, remplacez le HTML et le JavaScript des deux vues à partir des dossiers [compte rendu](vigie-5.6/widgets/compte-rendu-imprimable) et [accueil](vigie-5.6/widgets/saisie-en-seance). Conservez leurs tables et leurs droits. Testez une séance clôturée, les accès avec plusieurs profils et les sorties papier et courriel avant toute bascule.

**Déjà utilisateur de VIGIE ?** L’import crée un nouveau document. Il ne met pas à jour votre base. Faites une sauvegarde complète, conservez vos données dans votre espace privé et testez sur une copie. La 5.5 ajoute des tables, des colonnes et des règles d’accès. Remplacer uniquement les composants laisserait votre document incomplet.

La version 5.5 introduit **Classes** et **Brouillons**, ainsi que les champs **Journal**, **Revision** et **PhotoPP** dans Suivis, **Parcours** dans Echanges et **Cloture** dans Cellules. Aucun script de migration automatique n’est fourni. Comparez les effectifs, les décisions et les actions, puis vérifiez les droits sur les tables brutes avant toute bascule. Les anciennes séances sans instantané demandent une vérification manuelle de la classe et du PP.

Les tests locaux couvrent le parcours enseignant et GPDS, les brouillons, la clôture et deux courriels fictifs sans destinataire. Les contrôles d’accès et de concurrence ont été simulés. Vérifiez-les avec des comptes distincts et ouvrez les fichiers dans votre messagerie avant tout usage réel.

## Dépannage

| Difficulté | Vérification |
| --- | --- |
| Le guide affiche du code | Utilisez le [guide en ligne](https://julientexier86.github.io/repertoire-projets/vigie/). |
| Le dépôt du signalement échoue | Vérifiez les champs obligatoires, l’adresse du compte connecté et son habilitation. Avant de recommencer, recherchez la demande dans le fil. |
| La demande manque à l’ordre du jour | Vérifiez le rattachement dans le GPDS et l’intégration à la bonne séance. |
| La clôture est bloquée | Recherchez les brouillons en attente, les mesures manquantes, les doublons et les dates antérieures à la séance. |
| La synthèse reprend la réunion précédente | Vérifiez la clôture, actualisez la synthèse et contrôlez la séance sélectionnée. |

## Sources et versions

Les raccourcis des modèles publics ouvrent un volet dans votre document. Aucune adresse de document d’établissement n’est intégrée. Le modèle Découverte conserve un repère visuel pour identifier les données fictives.

Les [dix modules intégrés](vigie-5.6/widgets) couvrent l’accueil, le mode d’emploi, les signalements, la fiche élève, les échéances, le compte rendu, la synthèse par classe, le bilan, les enseignants et le GPDS. Le dossier `vigie-5.6` regroupe les sources de la version 5.6.0. Les fichiers de la release sont accompagnés de leurs [empreintes SHA-256](vigie-5.6/SHA256SUMS.txt).

[Journal des modifications](CHANGELOG.md) · [Toutes les versions](https://github.com/julientexier86/cellule-de-veille-grist/releases) · [Contribuer](CONTRIBUTING.md)

Conçu au collège Jean Jaurès de Gençay, académie de Poitiers. Licence [GNU AGPL v3](LICENSE).
