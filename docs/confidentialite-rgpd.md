# Confidentialité, droits d'accès et RGPD

Ce document donne des repères pratiques. **Il ne remplace ni un avis juridique ni l'accompagnement du délégué à la protection des données (DPD/DPO) de votre académie ou de votre organisme.**

## Nature des données

Une cellule de veille traite des données concernant des **mineurs** : identité, classe, difficultés scolaires, absentéisme, comportement, parfois situation familiale ou de santé. Ce sont des informations à traiter avec une grande prudence.

## Mesures intégrées au modèle

- **Champs sensibles masqués aux lecteurs** : règles d'accès Grist sur les colonnes *Situation_perso*, *Observations*, *Contact_famille*, *Accompagnement*, *Signalement_absenteisme* (table Suivis) et *Description* (table Signalements) pour le rôle « Lecteur ».
- **Impressions sans champs confidentiels par défaut** (compte rendu, fiche élève, échéances).
- Aucun appel à un service externe depuis les widgets.

## Mesures à prendre par l'établissement

1. **Vérifier les règles d'accès** avec un compte Lecteur réel avant la première séance.
2. **Limiter les comptes** aux personnes qui en ont besoin ; réviser la liste à chaque rentrée.
3. **Ne jamais publier de lien public** vers un document contenant des élèves.
4. **Formulaire enseignant** : voir les précautions dans [formulaire-enseignant.md](formulaire-enseignant.md).
5. **Registre des traitements** : déclarer le traitement auprès du DPD ; préciser finalité, base légale, durée de conservation, destinataires.
6. **Information des familles** : selon les modalités de votre établissement.
7. **Durée de conservation** : fixer une durée (par exemple, supprimer les suivis après la fin de la scolarité dans l'établissement) et la respecter à chaque changement d'année.
8. **Hébergement** : vérifier que l'instance Grist utilisée est celle autorisée par votre institution.
9. **Fichiers exportés et impressions** : les conserver comme des documents confidentiels (stockage sécurisé, destruction des copies papier inutiles).

## Ce que ce dépôt garantit

- Il ne contient **aucune donnée d'élève** : le modèle est vide, la démonstration est fictive.
- Le fichier `.grist` fourni ne contient pas l'historique de modifications du document d'origine.

## Ce que ce dépôt ne garantit pas

- La conformité de votre usage : elle dépend de l'organisation de votre établissement.
- Le bon fonctionnement des règles d'accès sur votre instance : à vérifier.
