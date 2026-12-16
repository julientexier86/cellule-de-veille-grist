function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function toRows(t){var ks=Object.keys(t),n=(t.id||[]).length,out=[];for(var i=0;i<n;i++){var o={};for(var j=0;j<ks.length;j++){o[ks[j]]=t[ks[j]][i];}out.push(o);}return out;}
function dfr(sec){if(typeof sec!=='number'||!sec)return '';var s=new Date(sec*1000).toISOString().slice(0,10);return s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4);}
function by(arr,id){for(var i=0;i<arr.length;i++){if(arr[i].id===id)return arr[i];}return null;}
function en(e){return e?(e.Identite||((e.Prenom2||'')+' '+(e.Nom2||'')).trim()):'';}
function cl(e){return e?(e.Classe_norm||e.Classe||''):'';}
var MOT=[['Apprentissage','Apprentissage'],['Comportement','Comportement'],['Absenteisme','Absentéisme / retards'],['Non_respect_regles','Non-respect des règles'],['Motivation','Motivation, investissement']];
var CSS='body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;color:#111;margin:0}.pg{page-break-after:always;padding:6mm 2mm}.pg:last-child{page-break-after:auto}h1{font-size:16pt;margin:0 0 4px}p{margin:3px 0}table{border-collapse:collapse;width:100%;font-size:10pt;margin-top:10px}th,td{border:1px solid #999;padding:5px 7px;text-align:left;vertical-align:top}th{background:#E8EAF6}.mut{color:#555}.conf{margin-top:16px;font-size:9pt;color:#555;border-top:1px solid #999;padding-top:6px}';
var PG='@page{size:A4 portrait;margin:12mm}';
var CONF='<p class="conf">Document confidentiel remis en main propre au professeur principal, dans le cadre de ses missions éducatives. Il ne contient que les informations nécessaires au suivi de la classe. Ne pas diffuser, ne pas copier, ne pas transmettre par messagerie ; à restituer ou à détruire en fin d’année.</p>';
grist.ready({requiredAccess:'full'});
var S={eleves:[],suivis:[],pers:[],cls:'',off:{},vig:false};
function pn(id){var p=by(S.pers,id);return p?p.Nom:'';}
function lastSv(e){var l=S.suivis.filter(function(s){return s.Eleve===e.id&&s.Est_dernier===true;});return l.length?l[0]:null;}
function motifsOf(s){if(!s)return '';var l=MOT.filter(function(m){return s[m[0]]===true;}).map(function(m){return m[1];});if(S.vig&&s.Situation_perso===true)l.push('Autre point de vigilance (voir avec la direction)');return l.join(' ; ');}
function groups(){
  var g={};
  S.eleves.filter(function(e){return e.En_veille===true;}).forEach(function(e){var c=cl(e)||'Sans classe';(g[c]=g[c]||[]).push(e);});
  return Object.keys(g).sort().map(function(c){var l=g[c].sort(function(a,b){return en(a).localeCompare(en(b));});var cnt={};l.forEach(function(e){if(e.Prof_principal)cnt[e.Prof_principal]=(cnt[e.Prof_principal]||0)+1;});var pp='',mx=0;for(var k in cnt){if(cnt[k]>mx){mx=cnt[k];pp=k;}}return {c:c,pp:pp,l:l};});
}
function sheet(g,forPrint){
  var rows=g.l.filter(function(e){return !S.off[e.id];}).map(function(e){var s=lastSv(e);return '<tr><td><b>'+esc(en(e))+'</b><br>'+esc(sourceCVE(s))+'</td><td>'+esc(dfr(e.Entree_en_veille))+'</td><td>'+esc(motifsOf(s))+'</td><td>'+esc(s?(s.Objectif||''):'')+'</td><td>'+esc(s?(s.Action||''):'')+'</td><td>'+esc(dfr(e.Reexamen_prevu))+'</td></tr>';}).join('');
  return '<div class="pg"><h1>Classe '+esc(g.c)+' — situations suivies en cellule de veille</h1><p class="mut">Professeur principal : '+esc(g.pp||'à renseigner')+' · état au '+dfr(Math.floor(Date.now()/1000))+'</p>'
    +(rows?'<table><tr><th>Élève</th><th>En veille depuis</th><th>Difficultés repérées</th><th>Objectif visé</th><th>Mesures décidées</th><th>Prochain point</th></tr>'+rows+'</table>':'<p class="mut">Aucun élève de cette classe n’est actuellement suivi.</p>')+CONF+'</div>';
}
function doPrint(inner){
  var L=String.fromCharCode(60);
  var html=L+'!doctype html>'+L+'html>'+L+'head>'+L+'meta charset="utf-8">'+L+'title>Synthèse par classe'+L+'/title>'+L+'style>'+CSS+PG+L+'/style>'+L+'/head>'+L+'body>'+inner+L+'/body>'+L+'/html>';
  var w=null;try{w=window.open('','_blank');}catch(e){w=null;}
  if(w){w.document.open();w.document.write(html);w.document.close();w.focus();setTimeout(function(){w.print();},400);}
  else{try{window.print();}catch(e2){document.getElementById('msg').innerHTML='<div class="err">Impression bloquée : autorisez les fenêtres surgissantes pour ce site.</div>';}}
}
function sourceCVE(s){let c=s&&by(S.cells,s.Cellule);return c?'CVE '+c.Numero+' · '+dfr(c.Date):'Séance à vérifier'}
function warning(){return S.cells.filter(c=>c.Numero&&!['Clôturée','Historique'].includes(c.Phase)).map(c=>'<div class="ctl">CVE '+esc(c.Numero)+' · '+esc(c.Phase||'à préparer')+' — décisions exclues tant que cette séance reste ouverte.</div>').join('')}
let meeting=0, generation=0;
const el=id=>document.getElementById(id);
function closed(){return S.cells.filter(c=>c.Date&&c.Numero&&['Clôturée','Historique'].includes(c.Phase)).sort((a,b)=>b.Date-a.Date||b.Numero-a.Numero)}
function eligible(){
 if(!meeting)return groups();
 if(!by(closed(),meeting))return [];
 const map=new Map();
 for(const s of S.suivis){
  if(s.Cellule!==meeting||!s.Statut)continue;
  const e=by(S.eleves,s.Eleve),c=String(cl(e)||'').trim();
  if(!c||!en(e))continue;
  if(!map.has(c))map.set(c,{c,l:[]});
  map.get(c).l.push({e,s});
 }
 return [...map.values()].sort((a,b)=>a.c.localeCompare(b.c,'fr')).map(g=>({...g,l:g.l.sort((a,b)=>en(a.e).localeCompare(en(b.e),'fr'))}));
}
function label(c){return 'CVE '+c.Numero+' du '+dfr(c.Date)}
function b64(t){return btoa(Array.from(new TextEncoder().encode(t),n=>String.fromCharCode(n)).join(''))}
function eml(subject,text){
 const encoded=b64(text.replace(/\r?\n/g,'\r\n')).match(/.{1,76}/g).join('\r\n');
 return ['X-Unsent: 1','Subject: =?UTF-8?B?'+b64(subject)+'?=','MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',encoded,''].join('\r\n')
}
function render(){
 const c=by(closed(),meeting),gs=eligible(),g=gs.find(x=>x.c===S.cls);
 let h='<h1>Communiquer avec les PP</h1>'+warning()+'<section class="ctl"><div class="bar"><label>1 · Document<select id="meeting"><option value="0">Fiche papier · suivis en cours</option>'+closed().map(x=>'<option value="'+x.id+'" '+(x.id===meeting?'selected':'')+'>Courriel · '+esc(label(x))+'</option>').join('')+'</select></label><label>2 · Classe<select id="cls"><option value="">Choisir une classe</option>'+gs.map(x=>'<option value="'+esc(x.c)+'" '+(x.c===S.cls?'selected':'')+'>'+esc(x.c)+' ('+x.l.length+')</option>').join('')+'</select></label></div>';
 h+=c?'Seules les décisions de cette séance sont proposées, y compris les levées de veille. Vérifiez la classe actuelle de chaque élève avant de continuer.':'Pour préparer un courriel, choisissez une séance clôturée dans « Document ». La fiche papier reprend le dernier suivi validé de chaque élève en veille.';
 if(!gs.length)h+='<p>Aucun dossier disponible. Vérifiez la clôture, le statut et la classe des élèves.</p>';
 h+='</section>';
 if(g&&!c){
  const n=g.l.filter(e=>!S.off[e.id]).length;
  h+='<div class="ctl"><strong>Fiche papier · '+esc(g.c)+' · '+n+' élève(s)</strong><p>Décochez les élèves à retirer. Relisez les objectifs et les mesures avant la remise en main propre.</p>'+g.l.map(e=>'<label class="line"><input type="checkbox" data-e="'+e.id+'" '+(S.off[e.id]?'':'checked')+'>'+esc(en(e))+'</label>').join('')+'<label class="line"><input id="vig" type="checkbox" '+(S.vig?'checked':'')+'>Indiquer les autres points de vigilance sans détail</label><button id="pb" '+(n?'':'disabled')+'>Imprimer la fiche</button></div><div class="prev">'+(n?sheet(g,false):'Sélectionnez un élève.')+'</div>';
 }
 if(g&&c){
  h+='<section class="ctl"><strong>3 · Choisir les mesures à transmettre</strong><p>Cochez les élèves avant de corriger le texte. Changer la sélection réinitialise vos corrections. Une mesure manquante doit être complétée dans VIGIE. Les observations internes restent exclues.</p>'+g.l.map(({s,e})=>'<label class="line"><input type="checkbox" data-s="'+s.id+'" '+(String(s.Action||'').trim()?'':'disabled')+'><b>'+esc(en(e))+'</b> · '+esc(String(s.Action||'').trim()||'Mesure manquante')+'</label>').join('')+'</section><section class="ctl"><strong>4 · Relire le courriel</strong><p id="count"></p><textarea id="draft" rows="10" aria-label="Corps du courriel"></textarea><label class="line"><input type="checkbox" id="ok">J’ai vérifié la classe, retiré les éléments confidentiels et vérifié que ces mesures peuvent être communiquées par messagerie professionnelle.</label><button id="save" disabled>Préparer le fichier Thunderbird (.eml)</button><p>Ouvrez le fichier dans Thunderbird. Si nécessaire, choisissez « Modifier comme un nouveau message ». Vérifiez le contenu puis saisissez vous-même l’adresse professionnelle du PP. Aucun envoi automatique. Supprimez le fichier après usage.</p></section>';
 }
 el('app').innerHTML=h;
 el('meeting').onchange=e=>{meeting=+e.target.value;S.cls='';S.off={};S.vig=false;render()};
 el('cls').onchange=e=>{S.cls=e.target.value;S.off={};S.vig=false;render()};
 if(!g)return;
 if(!c){
  el('vig').onchange=e=>{S.vig=e.target.checked;render()};
  document.querySelectorAll('[data-e]').forEach(x=>x.onchange=()=>{S.off[x.dataset.e]=!x.checked;render()});
  el('pb').onclick=()=>{if(g.l.some(e=>!S.off[e.id]))doPrint(sheet(g,true))};return;
 }
 const subject=label(c)+' · '+g.c,draft=el('draft'),ok=el('ok'),save=el('save');
 let n=0;
 function validate(){save.disabled=!(n&&ok.checked&&draft.value.trim())}
 function reset(){
  const rows=g.l.filter(({s})=>document.querySelector('[data-s="'+s.id+'"]').checked);
  n=rows.length;el('count').textContent=subject+' · '+n+' mesure(s) sélectionnée(s)';
  draft.value=n?'Bonjour,\n\nVoici les mesures retenues pour la classe de '+g.c+' lors de la '+label(c)+'.\n\n'+rows.map(({e,s})=>en(e)+' — '+String(s.Action).trim()).join('\n\n')+'\n\nMerci pour votre suivi.\nBien cordialement,':'';
  draft.disabled=!n;ok.checked=false;validate()
 }
 document.querySelectorAll('[data-s]').forEach(x=>x.onchange=reset);draft.oninput=()=>{ok.checked=false;validate()};ok.onchange=validate;reset();
 save.onclick=()=>{
  if(save.disabled)return;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([eml(subject,draft.value)],{type:'message/rfc822'}));a.download='VIGIE-CVE-'+c.Numero+'-'+g.c.replace(/[^a-z0-9_-]/gi,'_')+'.eml';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);ok.checked=false;validate()
 }
}
async function load(){
 const seq=++generation;
 try{
  const tables=await Promise.all(['Eleves','Suivis','Personnels','Cellules'].map(k=>grist.docApi.fetchTable(k)));
  if(seq!==generation)return;
  const signature=JSON.stringify(tables);
  if(signature===S.signature)return;
  [S.eleves,S.suivis,S.pers,S.cells]=tables.map(toRows);
  S.signature=signature;S.cls='';S.off={};S.vig=false;meeting=0;render()
 }catch(err){if(seq===generation){S.signature=null;el('app').textContent='Lecture impossible. Rechargez la page et vérifiez vos accès.'}}
}
grist.onRecords(load);load();
