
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
function analyse44(C,U,A,P,now,limit){
 const year=String(P.Annee_scolaire||'').trim(),y=Number(year.slice(0,4)),valid=y>=2000&&y<2200&&year===y+'-'+(y+1);
 const begin=Date.UTC(y,8,1)/1000,end=Date.UTC(y+1,8,1)/1000;
 const closed=new Map(C.filter(c=>c.Date&&c.Date<=now&&['Clôturée','Historique'].includes(c.Phase)).map(c=>[c.id,c]));
 const rows=U.filter(s=>s.Eleve&&s.Statut&&closed.has(s.Cellule)).map(s=>({...s,c:closed.get(s.Cellule)})).sort((a,b)=>a.c.Date-b.c.Date||a.c.Numero-b.c.Numero||a.id-b.id);
 const lev=P.Statut_levee||'Levée de veille',am=P.Statut_amelioration||'Amélioration';
 const months=Array.from({length:12},(_,i)=>({date:Date.UTC(y,8+i,1)/1000,in:0,out:0,back:0}));
 const previous=new Map(),progress=[],active=new Map(),left=new Set(),back=new Set(),improved=new Set(),lifted=new Set(),seen=new Set(),durations=[],annual=new Set(),linked=new Set(A.map(a=>a.Suivi));
 let evaluated=0,done=0,partial=0,unknown=0;
 for(const s of rows){
  const id=s.Eleve,t=s.c.Date,inYear=valid&&t>=begin&&t<end;
  const month=months[(new Date(t*1000).getUTCMonth()+4)%12];
  const prev=active.get(id);
  if(inYear){
   annual.add(s.id);seen.add(id);
   if(s.Statut===am)improved.add(id);
   if(['Réalisée','Partiellement','Non réalisée'].includes(s.Realisee)){
    evaluated++;if(s.Realisee==='Réalisée')done++;if(s.Realisee==='Partiellement')partial++
   }
  }
  if(inYear&&(s.Statut===am||s.Statut===lev)){
   const earlier=previous.get(id);
   progress.push({s,prior:earlier&&earlier.Statut!==lev&&earlier.Cellule!==s.Cellule?earlier:null})
  }
  previous.set(id,s);
  if(s.Statut===lev){
   if(inYear){
    month.out++;lifted.add(id);
    if(prev)durations.push((t-prev.start)/86400);else unknown++;
   }
   active.delete(id);left.add(id);continue
  }
  if(!prev&&inYear){month.in++;if(left.has(id)){month.back++;back.add(id)}}
  const run=['À suivre','Suivi en cours'].includes(s.Statut)?(prev?.run||0)+(prev?.s.Cellule===s.Cellule?0:1):0;
  active.set(id,{s,start:prev?.start??t,run})
 }
 const stale=[],repeat=[],noTask=[],due=[];
 for(const a of active.values()){
  const s=a.s,days=Math.floor((now-s.c.Date)/86400),item={...a,days};
  if(days>=limit)stale.push(item);
  if(a.run>=3)repeat.push(item);
  if(String(s.Action||'').trim()&&!linked.has(s.id))noTask.push(item);
  if(!s.Reexamen||s.Reexamen<now)due.push(item)
 }
 stale.sort((a,b)=>b.days-a.days);due.sort((a,b)=>(a.s.Reexamen||0)-(b.s.Reexamen||0));
 const owners=new Map();let total=0,lateCount=0,missing=0,noDate=0;
 for(const a of A){
  if(['Réalisée','Partiellement','Abandonnée'].includes(a.Statut))continue;
  const id=a.Responsable||0,o=owners.get(id)||{id,total:0,late:0,noDate:0,worst:0};
  total++;o.total++;if(!id)missing++;
  if(!a.Echeance){o.noDate++;noDate++}
  else if(a.Echeance<now){lateCount++;o.late++;o.worst=Math.max(o.worst,Math.floor((now-a.Echeance)/86400))}
  owners.set(id,o)
 }
 const tasks=A.filter(a=>annual.has(a.Suivi));
 return {progress,valid,year,months,back:back.size,improved:improved.size,lifted:lifted.size,seen:seen.size,durations,unknown,evaluated,done,partial,stale,repeat,noTask,due,owners:[...owners.values()].sort((a,b)=>b.late-a.late||b.total-a.total),total,lateCount,missing,noDate,tasks:tasks.length,finished:tasks.filter(a=>a.Statut==='Réalisée').length}
}

function calc(){
  var P=S.par[0]||{},lev=P.Statut_levee||'Levée de veille',am=P.Statut_amelioration||'Amélioration',ind=S.ind[0]||{};
  const now=Date.parse(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'}))/1000;
  const report=analyse44(S.cells,S.suivis,S.acts,P,now,30),y=parseInt(report.year,10),valid=report.valid;
  const period=S.cells.filter(c=>valid&&c.Date>=Date.UTC(y,8,1)/1000&&c.Date<Date.UTC(y+1,8,1)/1000);
  const cells=period.filter(c=>c.Date<=now&&['Clôturée','Historique'].includes(c.Phase)),dates=new Map(cells.map(c=>[c.id,c.Date]));
  const sv=S.suivis.filter(s=>dates.has(s.Cellule)&&s.Statut&&s.Eleve).sort((a,b)=>dates.get(a.Cellule)-dates.get(b.Cellule)||a.id-b.id);
  const ids=new Set(sv.map(s=>s.id)),ac=S.acts.filter(a=>ids.has(a.Suivi)),last=new Map(),active=new Map(),delays=[],niv={},mot={};
  const entrees=report.months.reduce((n,m)=>n+m.in,0);
  delays.push(...report.durations);
  for(const s of sv){last.set(s.Eleve,s);if(s.Statut===lev)active.delete(s.Eleve);else active.set(s.Eleve,true)}
  for(const e of S.eleves)if(last.has(e.id)){let k=cl(e)?cl(e).charAt(0)+'e':'?';niv[k]=(niv[k]||0)+1}
  for(const [k] of MOT)mot[k]=[...last.values()].filter(s=>s[k]===true).length;
  const ev=sv.filter(s=>['Réalisée','Partiellement','Non réalisée'].includes(s.Realisee));
  const distinct=status=>new Set(sv.filter(s=>s.Statut===status).map(s=>s.Eleve)).size;
  return {valid,annee:P.Annee_scolaire||'',suivis:last.size,entrees,levees:distinct(lev),amel:distinct(am),fin:active.size,delai:delays.length?Math.round(delays.reduce((a,b)=>a+b,0)/delays.length):null,pct:ev.length?ev.filter(s=>s.Realisee==='Réalisée').length/ev.length:null,niv,mot,nac:ac.length,nre:ac.filter(a=>a.Statut==='Réalisée').length,seances:cells.length,attente:period.length-cells.length+S.cells.filter(c=>!c.Date).length,evals:ev.length};
}
function body(){
  var c=calc(),h='<h1>Bilan annuel de la cellule de veille'+(c.annee?' — '+esc(c.annee):'')+'</h1><p class="mut">Établissement scolaire · édité le '+dfr(nowS())+'</p>';
  h+=(c.valid?'<p>Du 1er septembre au 31 août. Les entrées incluent les retours. La durée tient compte des débuts connus avant septembre. Un élève peut avoir connu une amélioration puis une levée.</p>':'<p>Année scolaire à configurer dans Parametres.</p>')+'<h2>Chiffres clés</h2>'+tbl(['Indicateur','Valeur'],[['Séances clôturées ou historiques',c.seances],['Séances à vérifier (ouvertes ou sans date)',c.attente],['Décisions précédentes évaluées',c.evals],['Élèves suivis',c.suivis],['Entrées en veille (épisodes)',c.entrees],['Levées de veille',c.levees],['Élèves avec amélioration',c.amel],['En veille au dernier passage de l’année',c.fin],['Durée moyenne des épisodes terminés dans l’année, début connu (jours)',c.delai===null?'—':c.delai],['Décisions précédentes réalisées parmi les évaluées',pc(c.pct)],['Actions enregistrées / réalisées',c.nac+' / '+c.nre]]);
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
  var c=calc();if(!c.valid){alert("Vérifiez l’année scolaire dans Parametres, par exemple 2026-2027.");return}if(!c.seances||c.attente){alert('Vérifier et clôturer les séances avant archivage.');return}if(!c.annee){document.getElementById('am').innerHTML='<div class="err">Renseignez d’abord l’année scolaire dans la table Parametres.</div>';return;}
  var rec={Annee:c.annee,Eleves_suivis:c.suivis,Entrees:c.entrees,Levees:c.levees,Ameliorations:c.amel,En_veille_fin:c.fin,Delai_moyen:c.delai,Pct_realisees:c.pct,Actions:c.nac},old=null;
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
