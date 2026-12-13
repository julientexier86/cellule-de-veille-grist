grist.ready({requiredAccess:'full'});
var PARAM={Annee_scolaire:'2026-2027',Statut_levee:'Levée de veille',Statut_amelioration:'Amélioration',Delai_alerte_reexamen_jours:14,Seuil_delai_veille_jours:60};
var MOTIFS=['Apprentissage','Comportement','Absentéisme / retards','Non-respect des règles','Motivation, investissement','Situation perso. / environnement'];
var PERS=['Principal','Principal adjoint','CPE',"Psychologue de l'Éducation nationale",'Assistante sociale','Infirmière scolaire'];
function n(t){return (t.id||[]).length;}
function init(){
  var m=document.getElementById('im');m.textContent='Initialisation en cours…';
  Promise.all(['Parametres','Indicateurs','Motifs','Personnels'].map(function(t){return grist.docApi.fetchTable(t);})).then(function(a){
    var acts=[],done=[];
    if(!n(a[0])){acts.push(['AddRecord','Parametres',null,PARAM]);done.push('paramètres');}
    if(!n(a[1])){acts.push(['AddRecord','Indicateurs',null,{Titre:'Indicateurs globaux'}]);done.push('indicateurs');}
    if(!n(a[2])){MOTIFS.forEach(function(x){acts.push(['AddRecord','Motifs',null,{Motif:x}]);});done.push('motifs de repérage');}
    if(!n(a[3])){PERS.forEach(function(x){acts.push(['AddRecord','Personnels',null,{Nom:x,Fonction:x,Courriel:'',Actif:true}]);});acts.push(['AddRecord','Personnels',null,{Nom:'Professeur principal (à préciser)',Fonction:'Professeur principal',Courriel:'',Actif:true}]);done.push('personnels génériques');}
    if(!acts.length){m.textContent='Les référentiels sont déjà initialisés : rien à faire.';return null;}
    return grist.docApi.applyUserActions(acts).then(function(){m.textContent='Initialisé : '+done.join(', ')+'. Vous pouvez passer à l’étape suivante.';});
  }).catch(function(e){m.textContent='Initialisation impossible : '+(e&&e.message?e.message:e);});
}
document.addEventListener('click',function(ev){if(ev.target&&ev.target.id==='init')init();});
