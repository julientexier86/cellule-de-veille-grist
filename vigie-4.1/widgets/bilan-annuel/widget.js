
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function toRows(t){var ks=Object.keys(t),n=(t.id||[]).length,out=[];for(var i=0;i<n;i++){var o={};for(var j=0;j<ks.length;j++){o[ks[j]]=t[ks[j]][i];}out.push(o);}return out;}
function lst(v){return (v&&v[0]==='L')?v.slice(1):[];}
function dfr(sec){if(typeof sec!=='number'||!sec)return '';var s=new Date(sec*1000).toISOString().slice(0,10);return s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4);}
function by(arr,id){for(var i=0;i<arr.length;i++){if(arr[i].id===id)return arr[i];}return null;}
function nowS(){return Math.floor(Date.now()/1000);}
function en(e){return e?(e.Identite||((e.Prenom2||'')+' '+(e.Nom2||'')).trim()):'';}
function cl(e){return e?(e.Classe_norm||e.Classe||''):'';}
var CSS='body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;color:#111;margin:18mm 14mm}h1{font-size:18pt;margin:0 0 4px}h2{font-size:13pt;margin:18px 0 6px}p{margin:3px 0}table{border-collapse:collapse;width:100%;font-size:9.5pt}th,td{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top}th{background:#E8EAF6}.mut{color:#555}.conf{margin-top:18px;font-size:9pt;color:#555;border-top:1px solid #999;padding-top:6px}';
var PG='@page{size:A4 landscape;margin:10mm}';
function tbl(heads,rows){if(!rows.length)return '<p class="mut">Aucun élément.</p>';return '<table><tr>'+heads.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>';}).join('')+'</table>';}
function doPrint(inner){
  var L=String.fromCharCode(60);
  var html=L+'!doctype html>'+L+'html>'+L+'head>'+L+'meta charset="utf-8">'+L+'title>Cellule de veille'+L+'/title>'+L+'style>'+CSS+PG+L+'/style>'+L+'/head>'+L+'body>'+inner+L+'/body>'+L+'/html>';
  var w=null;try{w=window.open('','_blank');}catch(e){w=null;}
  if(w){w.document.open();w.document.write(html);w.document.close();w.focus();setTimeout(function(){w.print();},400);}
  else{try{window.print();}catch(e2){document.getElementById('msg').innerHTML='<div class="err">Impression bloquée : autorisez les fenêtres surgissantes pour ce site.</div>';}}
}
var CONF='<p class="conf">Document confidentiel, destiné aux membres de la cellule de veille. Ne pas diffuser en dehors de l’établissement.</p>';
function pfx(){return CSS.replace('body{','.pv{');}

grist.ready({requiredAccess:'full'});
var S={eleves:[],suivis:[],cells:[],acts:[],par:[],ind:[],arch:[]};
var MOT=[['Apprentissage','Apprentissage'],['Comportement','Comportement'],['Absenteisme','Absentéisme / retards'],['Non_respect_regles','Non-respect des règles'],['Motivation','Motivation, investissement'],['Situation_perso','Situation perso. / environnement']];
function pc(x){return typeof x==='number'?Math.round(x*100)+' %':'—';}
function calc(){
  var P=S.par[0]||{},lev=P.Statut_levee||'Levée de veille',am=P.Statut_amelioration||'Amélioration',ind=S.ind[0]||{};
  var cells=S.cells.filter(c=>['Clôturée','Historique'].includes(c.Phase)&&c.Date), idsC=new Set(cells.map(c=>c.id)), sv=S.suivis.filter(s=>idsC.has(s.Cellule)&&s.Statut&&s.Eleve), idsS=new Set(sv.map(s=>s.id)),ac=S.acts.filter(a=>idsS.has(a.Suivi));
  var ids={},levs={};sv.forEach(function(s){ids[s.Eleve]=1;if(s.Statut===lev)levs[s.Eleve]=1;});
  var suivis=Object.keys(ids).length,entrees=0;S.eleves.forEach(function(e){if(ids[e.id])entrees+=(typeof e.Nb_episodes==='number'&&e.Nb_episodes>0)?e.Nb_episodes:1;});
  var amel=S.eleves.filter(function(e){return e.Dernier_statut===am;}).length,fin=S.eleves.filter(function(e){return e.En_veille===true;}).length;
  var niv={},mot={};MOT.forEach(function(m){mot[m[0]]=0;});
  S.eleves.forEach(function(e){if(ids[e.id]){var c=cl(e),k=c?c.charAt(0)+'e':'?';niv[k]=(niv[k]||0)+1;}});
  sv.forEach(function(s){if(s.Est_dernier===true){MOT.forEach(function(m){if(s[m[0]]===true)mot[m[0]]++;});}});
  var nac=ac.length,nre=ac.filter(function(a){return a.Statut==='Réalisée';}).length;
  return {annee:P.Annee_scolaire||'',suivis:suivis,entrees:entrees,levees:Object.keys(levs).length,amel:amel,fin:fin,delai:(typeof ind.Delai_moyen==='number')?ind.Delai_moyen:null,pct:(typeof ind.Pct_realisees==='number')?ind.Pct_realisees:null,niv:niv,mot:mot,nac:nac,nre:nre,seances:cells.length,attente:S.cells.length-cells.length,evals:sv.filter(s=>["Réalisée","Partiellement","Non réalisée"].includes(s.Realisee)).length};
}
function body(){
  var c=calc(),h='<h1>Bilan annuel de la cellule de veille'+(c.annee?' — '+esc(c.annee):'')+'</h1><p class="mut">Établissement scolaire · édité le '+dfr(nowS())+'</p>';
  h+='<h2>Chiffres clés</h2>'+tbl(['Indicateur','Valeur'],[['Séances clôturées ou historiques',c.seances],['Séances hors bilan',c.attente],['Décisions précédentes évaluées',c.evals],['Élèves suivis',c.suivis],['Entrées en veille (épisodes)',c.entrees],['Levées de veille',c.levees],['Élèves en amélioration (dernier suivi)',c.amel],['Élèves encore en veille',c.fin],['Délai moyen avant levée (jours)',c.delai===null?'—':c.delai],['Décisions précédentes réalisées parmi les évaluées',pc(c.pct)],['Actions enregistrées / réalisées',c.nac+' / '+c.nre]]);
  var nk=Object.keys(c.niv).sort();
  h+='<h2>Élèves suivis par niveau</h2>'+tbl(nk.map(function(k){return k;}),[nk.map(function(k){return c.niv[k];})]);
  h+='<h2>Motifs de repérage (dernier suivi de chaque élève)</h2>'+tbl(MOT.map(function(m){return m[1];}),[MOT.map(function(m){return c.mot[m[0]];})]);
  var ar=S.arch.slice().sort(function(a,b){return String(a.Annee)<String(b.Annee)?-1:1;});
  if(ar.length){h+='<h2>Comparaison avec les années archivées</h2>'+tbl(['Année','Élèves suivis','Entrées','Levées','Améliorations','Encore en veille','Délai moyen','Décisions précédentes réalisées parmi les évaluées'],ar.map(function(a){return [a.Annee,a.Eleves_suivis,a.Entrees,a.Levees,a.Ameliorations,a.En_veille_fin,a.Delai_moyen,pc(a.Pct_realisees)];}).concat([[c.annee+' (en cours)',c.suivis,c.entrees,c.levees,c.amel,c.fin,c.delai===null?'—':c.delai,pc(c.pct)]]));}
  return h+CONF;
}
function shell(){
  document.getElementById('app').innerHTML='<div class="bar"><b>Bilan annuel</b><span class="sp"></span><button id="ab" type="button">Archiver le bilan de l’année</button><button id="pb" type="button">Imprimer / Enregistrer en PDF</button></div><div id="am"></div><div class="prev" id="pv"></div>';
  upd();
}
function upd(){var pv=document.getElementById('pv');if(pv)pv.innerHTML='<style>'+pfx()+'</style><div class="pv">'+body()+'</div>';}
function archive(){
  var c=calc();if(!c.seances||c.attente){alert('Vérifier et clôturer les séances avant archivage.');return}if(!c.annee){document.getElementById('am').innerHTML='<div class="err">Renseignez d’abord l’année scolaire dans la table Parametres.</div>';return;}
  var rec={Annee:c.annee,Eleves_suivis:c.suivis,Entrees:c.entrees,Levees:c.levees,Ameliorations:c.amel,En_veille_fin:c.fin,Delai_moyen:c.delai||0,Pct_realisees:c.pct,Actions:c.nac},old=null;
  S.arch.forEach(function(a){if(a.Annee===c.annee)old=a;});
  if(old&&!confirm('Remplacer le bilan déjà archivé de cette année ?'))return;
  var act=old?['UpdateRecord','BilansAnnuels',old.id,rec]:['AddRecord','BilansAnnuels',null,rec];
  grist.docApi.applyUserActions([act]).then(function(){document.getElementById('am').innerHTML='<div class="ok">Bilan '+esc(c.annee)+' archivé. Il sera conservé dans la table BilansAnnuels lors du changement d’année.</div>';return load();}).catch(function(e){document.getElementById('am').innerHTML='<div class="err">Archivage impossible : '+esc(e&&e.message?e.message:e)+'</div>';});
}
document.addEventListener('click',function(ev){if(ev.target.id==='pb')doPrint(body());else if(ev.target.id==='ab')archive();});
var ready=false;
function load(){return Promise.all(['Eleves','Suivis','Cellules','Actions','Parametres','Indicateurs','BilansAnnuels'].map(function(n){return grist.docApi.fetchTable(n);})).then(function(a){S.eleves=toRows(a[0]);S.suivis=toRows(a[1]);S.cells=toRows(a[2]).filter(function(c){return c.Numero;});S.acts=toRows(a[3]);S.par=toRows(a[4]);S.ind=toRows(a[5]);S.arch=toRows(a[6]);if(!ready){ready=true;shell();}else{upd();}});}
grist.onRecords(function(){load();});
load();
