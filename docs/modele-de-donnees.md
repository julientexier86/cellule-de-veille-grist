# Modèle de données

Document généré à partir des métadonnées du modèle `Modele-Cellule-de-veille-V2.grist`. Les colonnes de nature « formule » sont calculées par Grist : **ne pas les modifier ni les renommer**. Les colonnes « saisie » sont celles que l'on remplit.

Les identifiants (colonnes `Eleve`, `Cellule`, `Responsable`…) sont des références vers d'autres tables. Les libellés affichés dans Grist peuvent différer de l'identifiant technique indiqué ici.

### Table `Eleves`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Classe` | Text | saisie |  |
| `Nb_seances` | Int | formule | `len(Suivis.lookupRecords(Eleve=$id))` |
| `Dernier_statut` | Text | formule | `s = [r for r in sorted(Suivis.lookupRecords(Eleve=$id), key=lambda r: r.Cellule.Numero) if r.Statut] ; return s[-1].Statut if s else ""` |
| `En_veille` | Bool | formule | `$Nb_seances > 0 and $Dernier_statut != Parametres.all[0].Statut_levee` |
| `Entree_en_veille` | Date | formule | `lev = Parametres.all[0].Statut_levee ; debut = None ; leve = False ; for r in sorted(Suivis.lookupRecords(Eleve=$id), key=lambda r: r.Cellule.Numero or 0): ;   if debut is None or leve: ;     debut = r.Cellule.Date ;     leve = False ;   if r.Statut == lev: ;     leve = True ; return debut` |
| `Levee_le` | Date | formule | `lev = Parametres.all[0].Statut_levee ; debut = None ; leve = False ; fin = None ; for r in sorted(Suivis.lookupRecords(Eleve=$id), key=lambda r: r.Cellule.Numero or 0): ;   if debut is None or leve: ;     debut = r.Cellule.Date ;     leve = False ;     fin = None ;   if r.Statut == lev: ;     leve = True ;     fin = r.Cellule.Date ; return fin` |
| `Delai_jours` | Int | formule | `return ($Levee_le - $Entree_en_veille).days if $Levee_le and $Entree_en_veille else None` |
| `Niveau_eleves_suivis_` | Text | formule | `c = "".join(($Classe or "").split()) ; return c[:1] + "e" if (c and $Nb_seances) else ""` |
| `Prenom` | Text | formule | `$Prenom2` |
| `Nom` | Text | formule | `$Nom2` |
| `Prof_principal` | Text | saisie |  |
| `Naissance` | Date | saisie |  |
| `Identite` | Text | formule | `return "%s %s" % ($Prenom, $Nom.upper())` |
| `Classe_norm` | Text | formule | `c = "".join(($Classe or "").split()).upper() ; return c[:1] + " " + c[1:] if c else ""` |
| `Nom2` | Text | saisie |  |
| `Prenom2` | Text | saisie |  |
| `Sexe` | Text | saisie |  |
| `Dernier_suivi` | Ref:Suivis | formule | `max(Suivis.lookupRecords(Eleve=$id), key=lambda r: r.Cellule.Numero or 0, default=None)` |
| `Premiere_cellule` | Ref:Cellules | formule | `min([r.Cellule for r in Suivis.lookupRecords(Eleve=$id) if r.Cellule], key=lambda c: c.Numero or 0, default=None)` |
| `Nb_episodes` | Int | formule | `lev = Parametres.all[0].Statut_levee ; n = 0 ; leve = True ; for r in sorted(Suivis.lookupRecords(Eleve=$id), key=lambda r: r.Cellule.Numero or 0): ;   if leve: ;     n += 1 ;     leve = False ;   if r.Statut == lev: ;     leve = True ; return n` |
| `Jours_en_veille` | Int | formule | `(TODAY() - $Entree_en_veille).days if $En_veille and $Entree_en_veille else None` |
| `Reexamen_prevu` | Date | formule | `$Dernier_suivi.Reexamen if $En_veille else None` |
| `Nb_signalements_ouverts` | Int | formule | `len([s for s in Signalements.lookupRecords(Eleve=$id) if s.Statut in ('Nouveau', "À l'ordre du jour")])` |
| `Raison_ordre_du_jour` | Text | formule | `raisons = [] ; if $Nb_signalements_ouverts: ;   raisons.append('Nouveau signalement') ; if $En_veille: ;   rx = $Dernier_suivi.Reexamen ;   delai = Parametres.all[0].Delai_alerte_reexamen_jours or 0 ;   if not rx: ;     raisons.append('En veille sans date de réexamen') ;   elif rx <= TODAY() + datetime.timedelta(days=delai): ;     raisons.append('Réexamen prévu le ' + rx.strftime('%d/%m/%Y')) ; return ' · '.join(raisons)` |
| `A_examiner` | Bool | formule | `bool($Raison_ordre_du_jour)` |
| `Alerte_delai` | Bool | formule | `bool($En_veille and $Jours_en_veille and $Jours_en_veille > (Parametres.all[0].Seuil_delai_veille_jours or 99999))` |
| `Reexamen_proche` | Bool | formule | `bool($En_veille and $Reexamen_prevu and $Reexamen_prevu <= TODAY() + datetime.timedelta(days=(Parametres.all[0].Delai_alerte_reexamen_jours or 0)))` |

### Table `Cellules`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Numero` | Int | saisie |  |
| `Date` | Date | saisie |  |
| `Niveaux` | ChoiceList | saisie |  |
| `Presents` | RefList:Personnels | saisie |  |
| `Excuses` | RefList:Personnels | saisie |  |
| `Libelle` | Text | formule | `"CVE %d" % $Numero if $Numero else ""` |
| `Nb_examines` | Int | formule | `len(Suivis.lookupRecords(Cellule=$id))` |
| `Nouveaux_eleves_1re_inscription_` | Int | formule | `len([s for s in Suivis.lookupRecords(Cellule=$id) if not any(p.Cellule.Numero < $Numero for p in Suivis.lookupRecords(Eleve=s.Eleve))])` |
| `Nb_levees` | Int | formule | `len([s for s in Suivis.lookupRecords(Cellule=$id) if s.Statut == Parametres.all[0].Statut_levee])` |
| `Nb_realisees` | Int | formule | `len(Suivis.lookupRecords(Cellule=$id, Realisee="Réalisée"))` |
| `Nb_partielles` | Int | formule | `len(Suivis.lookupRecords(Cellule=$id, Realisee="Partiellement"))` |
| `Nb_non_realisees` | Int | formule | `len(Suivis.lookupRecords(Cellule=$id, Realisee="Non réalisée"))` |
| `Pct_realisees` | Numeric | formule | `total = $Nb_realisees + $Nb_partielles + $Nb_non_realisees ; return $Nb_realisees / float(total) if total else None` |
| `Annee` | Text | déclencheur | `Parametres.all[0].Annee_scolaire if Parametres.all else ''` |
| `Nb_entrees` | Int | formule | `len([s for s in Suivis.lookupRecords(Cellule=$id) if s.Debut_episode])` |
| `En_veille_cumul` | Int | formule | `SUM(c.Nb_entrees - c.Nb_levees for c in Cellules.all if (c.Numero or 0) <= ($Numero or 0))` |

### Table `Suivis`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Cellule` | Ref:Cellules | saisie |  |
| `Eleve` | Ref:Eleves | saisie |  |
| `Apprentissage` | Bool | saisie |  |
| `Comportement` | Bool | saisie |  |
| `Absenteisme` | Bool | saisie |  |
| `Non_respect_regles` | Bool | saisie |  |
| `Motivation` | Bool | saisie |  |
| `Situation_perso` | Bool | saisie |  |
| `Observations` | Text | saisie |  |
| `Realisee` | Choice | saisie |  |
| `Bilan` | Text | saisie |  |
| `Objectif` | Text | saisie |  |
| `Action` | Text | saisie |  |
| `Responsable` | Ref:Personnels | saisie |  |
| `Reexamen` | Date | saisie |  |
| `Critere_levee` | Text | saisie |  |
| `Contact_famille` | Text | saisie |  |
| `Accompagnement` | Text | saisie |  |
| `Signalement_absenteisme` | Choice | saisie |  |
| `Statut` | Choice | saisie |  |
| `Classe` | Text | formule | `return $Eleve.Classe_norm` |
| `Decision_precedente` | Text | formule | `prev = sorted([r for r in Suivis.lookupRecords(Eleve=$Eleve) if r.Cellule.Numero < $Cellule.Numero], key=lambda r: r.Cellule.Numero) ; return prev[-1].Action if prev else ""` |
| `Est_dernier` | Bool | formule | `bool($Eleve) and $Eleve.Dernier_suivi.id == $id` |
| `Debut_episode` | Bool | formule | `if not ($Eleve and $Cellule): ;   return False ; prev = sorted([r for r in Suivis.lookupRecords(Eleve=$Eleve) if (r.Cellule.Numero or 0) < ($Cellule.Numero or 0)], key=lambda r: r.Cellule.Numero or 0) ; return (not prev) or prev[-1].Statut == Parametres.all[0].Statut_levee` |
| `Reexamen_echu` | Bool | formule | `bool($Reexamen and $Est_dernier and $Statut != Parametres.all[0].Statut_levee and $Reexamen <= TODAY())` |
| `Nb_actions` | Int | formule | `len(Actions.lookupRecords(Suivi=$id))` |
| `Motifs` | Text | formule | `m = [] ; if $Apprentissage: m.append('Apprentissage') ; if $Comportement: m.append('Comportement') ; if $Absenteisme: m.append('Absentéisme / retards') ; if $Non_respect_regles: m.append('Non-respect des règles') ; if $Motivation: m.append('Motivation') ; if $Situation_perso: m.append('Situation perso.') ; return ', '.join(m)` |
| `Num_cellule` | Int | formule | `$Cellule.Numero` |
| `Actions_en_retard` | Int | formule | `len([a for a in Actions.lookupRecords(Suivi=$id) if a.En_retard])` |

### Table `Motifs`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Motif` | Text | saisie |  |
| `Nb` | Int | formule | `champ = {"Apprentissage":"Apprentissage","Comportement":"Comportement","Absentéisme / retards":"Absenteisme","Non-respect des règles":"Non_respect_regles","Motivation, investissement":"Motivation","Situation perso. / environnement":"Situation_perso"}[$Motif] ; return len([s for s in Suivis.all if s.Est_dernier and getattr(s, champ)])` |

### Table `Indicateurs`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Titre` | Text | saisie |  |
| `Nb_cellules` | Int | formule | `len(Cellules.all)` |
| `Nb_eleves` | Int | formule | `len([e for e in Eleves.all if e.Nb_seances])` |
| `Nb_veille` | Int | formule | `len([e for e in Eleves.all if e.En_veille])` |
| `Nb_amelioration` | Int | formule | `len([e for e in Eleves.all if e.Dernier_statut == Parametres.all[0].Statut_amelioration])` |
| `Nb_levees` | Int | formule | `len([e for e in Eleves.all if e.Dernier_statut == Parametres.all[0].Statut_levee])` |
| `Delai_moyen` | Numeric | formule | `d = [e.Delai_jours for e in Eleves.all if e.Delai_jours is not None] ; return round(sum(d) / float(len(d))) if d else None` |
| `Pct_realisees` | Numeric | formule | `tot = [s for s in Suivis.all if s.Realisee in ("Réalisée","Partiellement","Non réalisée")] ; return len([s for s in tot if s.Realisee == "Réalisée"]) / float(len(tot)) if tot else None` |
| `Nb_a_examiner` | Int | formule | `len([e for e in Eleves.all if e.A_examiner])` |
| `Nb_signalements_ouverts` | Int | formule | `len([s for s in Signalements.all if s.Statut in ('Nouveau', "À l'ordre du jour")])` |
| `Nb_actions_retard` | Int | formule | `len([a for a in Actions.all if a.En_retard])` |
| `Nb_alertes_delai` | Int | formule | `len([e for e in Eleves.all if e.Alerte_delai])` |
| `Pct_actions_realisees` | Numeric | formule | `tot = [a for a in Actions.all if a.Statut and a.Statut != 'Abandonnée'] ; return len([a for a in tot if a.Statut == 'Réalisée']) / float(len(tot)) if tot else None` |
| `Pct_realisees_ou_partielles` | Numeric | formule | `tot = [s for s in Suivis.all if s.Realisee in ('Réalisée','Partiellement','Non réalisée')] ; return len([s for s in tot if s.Realisee in ('Réalisée','Partiellement')]) / float(len(tot)) if tot else None` |

### Table `Eleves_summary_Niveau_eleves_suivis_`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Niveau_eleves_suivis_` | Text | saisie |  |
| `group` | RefList:Eleves | formule | `table.getSummarySourceGroup(rec)` |
| `Eleves` | Int | formule | `len($group)` |
| `Nb_seances` | Int | formule | `SUM($group.Nb_seances)` |
| `Delai_jours` | Int | formule | `SUM($group.Delai_jours)` |

### Table `Suivis_summary_Responsable`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Responsable` | Ref:Personnels | saisie |  |
| `group` | RefList:Suivis | formule | `table.getSummarySourceGroup(rec)` |
| `count` | Int | formule | `len($group)` |

### Table `Suivis_summary_Cellule_Realisee`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Cellule` | Ref:Cellules | saisie |  |
| `Realisee` | Choice | saisie |  |
| `group` | RefList:Suivis | formule | `table.getSummarySourceGroup(rec)` |
| `count` | Int | formule | `len($group)` |

### Table `Personnels`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Nom` | Text | saisie |  |
| `Fonction` | Choice | saisie |  |
| `Courriel` | Text | saisie |  |
| `Actif` | Bool | saisie |  |

### Table `Parametres`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Annee_scolaire` | Text | saisie |  |
| `Statut_levee` | Text | saisie |  |
| `Statut_amelioration` | Text | saisie |  |
| `Delai_alerte_reexamen_jours` | Int | saisie |  |
| `Seuil_delai_veille_jours` | Int | saisie |  |

### Table `Actions`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Suivi` | Ref:Suivis | saisie |  |
| `Description` | Text | saisie |  |
| `Responsable` | Ref:Personnels | saisie |  |
| `Echeance` | Date | saisie |  |
| `Statut` | Choice | saisie |  |
| `Eleve` | Ref:Eleves | formule | `$Suivi.Eleve` |
| `Cellule` | Ref:Cellules | formule | `$Suivi.Cellule` |
| `En_retard` | Bool | formule | `bool($Echeance and $Echeance < TODAY() and $Statut not in ('Réalisée', 'Partiellement', 'Abandonnée'))` |
| `Jours_retard` | Int | formule | `(TODAY() - $Echeance).days if $En_retard else None` |

### Table `Signalements`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Date_signalement` | Date | saisie |  |
| `Eleve` | Ref:Eleves | saisie |  |
| `Signale_par` | Ref:Personnels | saisie |  |
| `Motifs` | ChoiceList | saisie |  |
| `Description` | Text | saisie |  |
| `Statut` | Choice | saisie | Nouveau, À l'ordre du jour, Traité, Classé |
| `Cellule_integree` | Ref:Cellules | automatique | renseignée par le bouton « Intégrer à la cellule » |

### Table `BilansAnnuels`

| Colonne | Type | Nature | Formule / valeur par défaut |
|---|---|---|---|
| `Annee` | Text | saisie |  |
| `Eleves_suivis` | Int | saisie |  |
| `Entrees` | Int | saisie |  |
| `Levees` | Int | saisie |  |
| `Ameliorations` | Int | saisie |  |
| `En_veille_fin` | Int | saisie |  |
| `Delai_moyen` | Numeric | saisie |  |
| `Pct_realisees` | Numeric | saisie |  |
| `Actions` | Int | saisie |  |
| `Notes` | Text | saisie |  |


## Restitution depuis la version 5.6

`Cellules.Conclusion` est une colonne texte facultative. Le widget limite la saisie à 350 caractères. La feuille de route sélectionne les actions de la séance par responsable et écarte les actions réalisées ou abandonnées.
