function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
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
  var html=L+'!doctype html>'+L+'html>'+L+'head>'+L+'meta charset="utf-8">'+L+'title>Communiquer avec les PP'+L+'/title>'+L+'style>'+CSS+PG+L+'/style>'+L+'/head>'+L+'body>'+inner+L+'/body>'+L+'/html>';
  var w=null;try{w=window.open('','_blank');}catch(e){w=null;}
  if(w){w.document.open();w.document.write(html);w.document.close();w.focus();setTimeout(function(){w.print();},400);}
  else{try{window.print();}catch(e2){document.getElementById('msg').innerHTML='<div class="err">Impression bloquée : autorisez les fenêtres surgissantes pour ce site.</div>';}}
}
function sourceCVE(s){let c=s&&by(S.cells,s.Cellule);return c?'Cellule de veille '+c.Numero+' · '+dfr(c.Date):'Séance à vérifier'}
function warning(){return S.cells.filter(c=>c.Numero&&!['Clôturée','Historique'].includes(c.Phase)).map(c=>'<div class="ctl">Cellule de veille '+esc(c.Numero)+' · '+esc(c.Phase||'à préparer')+' — décisions exclues tant que cette séance reste ouverte.</div>').join('')}
let meeting=0, generation=0;
const el=id=>document.getElementById(id);
function closed(){return S.cells.filter(c=>c.Date&&c.Numero&&['Clôturée','Historique'].includes(c.Phase)).sort((a,b)=>b.Date-a.Date||b.Numero-a.Numero)}

const mails55=new Map(),approved55=new Set();
let stored55=[],editing55=false;
const mailKey55=(m,c)=>JSON.stringify([m,c]);
const argumentsChanged55=g=>g.l.some(x=>x.changed);
const stamp55=g=>JSON.stringify(g.l.map(({s,e})=>[s.id,s.PhotoPP||'',s.Action,en(e),s.Statut,!!argumentsChanged55(g),cl(e),e.Prof_principal]));
function historical55(s,e){
 let snap;try{snap=JSON.parse(s.PhotoPP||'null')}catch{}
 if(!snap)return {s,e,old:true};
 return {s:{...s,Action:snap.action,Statut:snap.statut},e:{...e,Classe:snap.classe,Classe_norm:snap.classe,Prof_principal:snap.pp},changed:String(e.Classe||'').trim()!==snap.classe||(e.Prof_principal||'')!==snap.pp}
}
function zip55(files){
 const enc=new TextEncoder(),b=[],central=[];
 function put(a,...values){for(let [n,v] of values)for(let k=0;k<n;k++)a.push(v>>>(8*k)&255)}
 function append(a,arr){for(const x of arr)a.push(x)}
 files.forEach(([file,body])=>{
  const name=enc.encode(file),raw=enc.encode(body),offset=b.length;
  let crc=-1;for(let x of raw){crc^=x;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=~crc;
  const common=[[2,20],[2,2048],[2,0],[2,0],[2,33],[4,crc],[4,raw.length],[4,raw.length],[2,name.length],[2,0]];
  put(b,[4,0x04034b50],...common);append(b,name);append(b,raw);
  put(central,[4,0x02014b50],[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,offset]);append(central,name)
 });
 const start=b.length;append(b,central);
 put(b,[4,0x06054b50],[2,0],[2,0],[2,files.length],[2,files.length],[4,central.length],[4,start],[2,0]);
 return new Uint8Array(b)
}
function download55(content,type,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function basket55(c,gs){
 const missing=S.suivis.filter(s=>s.Cellule===c.id&&s.Statut&&!gs.some(g=>g.l.some(x=>x.s.id===s.id))).length;
 return '<section class="ctl"><strong>Lot Thunderbird · '+esc(label(c))+'</strong><p>Ouvrez chaque classe, sélectionnez les mesures et vérifiez le texte. Seules les classes cochées après relecture seront exportées. Les corrections restent en mémoire dans cet onglet. Aucun destinataire, aucun envoi.</p>'+
 (missing?'<p role="alert">'+missing+' dossier(s) sans classe ou identité exploitable. Vérifiez la base avant toute diffusion.</p>':'')+
 '<div id="lot55" class="bar">'+gs.map((g,i)=>'<button data-group="'+i+'">'+esc(g.c)+' · '+g.l.filter(x=>String(x.s.Action||'').trim()).length+' mesure(s)</button>').join('')+'</div><p id="approval55"></p><button id="zip55" disabled>Télécharger les brouillons relus (.zip)</button><p>Décompressez l’archive, ouvrez chaque fichier .eml dans Thunderbird et vérifiez le destinataire. Supprimez les copies locales après usage.</p></section>'
}
function wireBatch55(c,gs){
 const zip=el('zip55');
 const approved=()=>gs.filter(g=>{const key=mailKey55(c.id,g.c),p=mails55.get(key);return approved55.has(key)&&p?.stamp===stamp55(g)&&p.text.trim()});
 function update(){
  const ready=approved();el('approval55').textContent=ready.length+' / '+gs.length+' classe(s) relue(s) · '+ready.map(g=>g.c).join(', ');
  zip.disabled=!ready.length;
  document.querySelectorAll('[data-group]').forEach(b=>{const g=gs[+b.dataset.group];b.setAttribute('aria-pressed',String(ready.includes(g)));b.onclick=()=>{S.cls=g.c;render()}})
 }
 update();
 zip.onclick=async()=>{
  const ready=approved(),before=JSON.stringify(ready.map(g=>mails55.get(mailKey55(c.id,g.c))));if(!ready.length||!confirm('Créer '+ready.length+' brouillon(s) confidentiel(s) pour '+ready.map(g=>g.c).join(', ')+' ? Les autres classes sont exclues.'))return;
  if(!await fresh55()||!zip.isConnected||before!==JSON.stringify(approved().map(g=>mails55.get(mailKey55(c.id,g.c)))))return;
  const files=ready.map((g,i)=>[String(i+1).padStart(2,'0')+'-Cellule-'+c.Numero+'-'+g.c.replace(/[^a-z0-9_-]/gi,'_')+'.eml',eml(label(c)+' · '+g.c,mails55.get(mailKey55(c.id,g.c)).text)]);
  download55(zip55(files),'application/zip','VIGIE-Cellule-'+c.Numero+'.zip')
 };
 return update
}
async function fresh55(){
 try{
  const fresh=await Promise.all(['Eleves','Suivis','Personnels','Cellules'].map(k=>grist.docApi.fetchTable(k)));
  if(JSON.stringify(fresh)===S.signature)return true;
  alert('Les données ont changé. Conservez vos corrections puis actualisez et relisez les dossiers.');return false
 }catch{alert('Connexion interrompue. Vérification impossible.');return false}
}
function edit55(c,g,update){
 const key=mailKey55(c.id,g.c),draft=el('draft'),ok=el('ok'),save=el('save'),subject=label(c)+' · '+g.c;
 const boxes=Array.from(document.querySelectorAll('[data-s]')),stamp=stamp55(g);
 let memo=mails55.get(key);
 if(memo&&memo.stamp!==stamp){approved55.delete(key);el('prior55').textContent='Données modifiées · ancien texte à comparer avant toute réutilisation : '+memo.text;memo=null}
 const selected=()=>g.l.filter(({s})=>boxes.some(b=>+b.dataset.s===s.id&&b.checked&&!b.disabled));
 const standard=rows=>rows.length?'Bonjour,\n\nVoici les mesures retenues pour la classe de '+g.c+' lors de la '+label(c)+'.\n\n'+rows.map(({e,s})=>en(e)+' — '+String(s.Action).trim()).join('\n\n')+'\n\nMerci pour votre suivi.\nBien cordialement,':'';
 function check(){
  const rows=selected();const valid=rows.length&&draft.value.trim();
  ok.disabled=!valid;if(!valid)ok.checked=false;
  save.disabled=!(valid&&ok.checked);
  if(ok.checked)approved55.add(key);else approved55.delete(key);
  memo={stamp,text:draft.value,ids:rows.map(x=>x.s.id),custom:draft.value!==standard(rows)};
  mails55.set(key,memo);draft.disabled=!rows.length;
  el('count').textContent=subject+' · '+rows.length+' mesure(s) sélectionnée(s)';update()
 }
 function restore(){
  boxes.forEach(b=>b.checked=!b.disabled&&!!memo?.ids.includes(+b.dataset.s));
  draft.value=memo?.text||'';ok.checked=approved55.has(key);check()
 }
 function reset(){
  if(memo?.custom){
   if(!confirm('Recomposer le texte avec cette sélection ? La version précédente restera affichée sous le brouillon.'))return restore();
   el('prior55').textContent=memo.text
  }
  draft.value=standard(selected());ok.checked=false;check()
 }
 for(const b of boxes)b.onchange=reset;
 el('all55').onclick=()=>{boxes.forEach(b=>b.checked=!b.disabled);reset()};
 draft.oninput=()=>{ok.checked=false;check()};ok.onchange=check;restore();
 save.onclick=async()=>{if(!save.disabled&&await fresh55()&&save.isConnected&&!save.disabled)download55(eml(subject,draft.value),'message/rfc822','VIGIE-'+c.Numero+'-'+g.c.replace(/[^a-z0-9_-]/gi,'_')+'.eml')}
}

function eligible(){
 if(!meeting)return groups();
 if(!by(closed(),meeting))return [];
 const map=new Map();
 for(const s of S.suivis){
  if(s.Cellule!==meeting||!s.Statut)continue;
  const live=by(S.eleves,s.Eleve);if(!live)continue;const row=historical55(s,live),e=row.e,c=String(cl(e)||'').trim();
  if(!c||!en(e))continue;
  if(!map.has(c))map.set(c,{c,l:[]});
  map.get(c).l.push(row);
 }
 return [...map.values()].sort((a,b)=>a.c.localeCompare(b.c,'fr')).map(g=>({...g,l:g.l.sort((a,b)=>en(a.e).localeCompare(en(b.e),'fr'))}));
}
function label(c){return 'Cellule de veille '+c.Numero+' du '+dfr(c.Date)}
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
 h+='</section>';if(c)h+=basket55(c,gs);
 if(g&&!c){
  const n=g.l.filter(e=>!S.off[e.id]).length;
  h+='<div class="ctl"><strong>Fiche papier · '+esc(g.c)+' · '+n+' élève(s)</strong><p>Décochez les élèves à retirer. Relisez les objectifs et les mesures avant la remise en main propre.</p>'+g.l.map(e=>'<label class="line"><input type="checkbox" data-e="'+e.id+'" '+(S.off[e.id]?'':'checked')+'>'+esc(en(e))+'</label>').join('')+'<label class="line"><input id="vig" type="checkbox" '+(S.vig?'checked':'')+'>Indiquer les autres points de vigilance sans détail</label><button id="pb" '+(n?'':'disabled')+'>Imprimer la fiche</button></div><div class="prev">'+(n?sheet(g,false):'Sélectionnez un élève.')+'</div>';
 }
 if(g&&c){
  h+='<section class="ctl"><b>'+esc(g.c)+' · PP à la clôture · '+esc([...new Set(g.l.map(x=>x.e.Prof_principal||'à vérifier'))].join(', '))+'</b>'+
  (g.l.some(x=>x.old)?'<p>Ancienne séance sans instantané · classe actuelle à vérifier.</p>':'')+(g.l.some(x=>x.changed)?'<p role="alert">La classe ou le PP a changé. Vérifiez chaque destinataire avant diffusion.</p>':'')+'<button id="all55">Sélectionner toutes les mesures disponibles</button></section>';
  h+='<section class="ctl"><strong>3 · Choisir les mesures à transmettre</strong><p>Cochez les élèves avant de corriger le texte. Une modification de la sélection demande confirmation si le texte a été corrigé. Une mesure manquante doit être complétée dans VIGIE. Les observations internes restent exclues.</p>'+g.l.map(({s,e})=>'<label class="line"><input type="checkbox" data-s="'+s.id+'" '+(String(s.Action||'').trim()?'':'disabled')+'><b>'+esc(en(e))+'</b> · '+esc(String(s.Action||'').trim()||'Mesure manquante')+'</label>').join('')+'</section><section class="ctl"><strong>4 · Relire le courriel</strong><p id="count"></p><textarea id="draft" rows="10" aria-label="Corps du courriel"></textarea><p id="prior55" style="white-space:pre-wrap"></p><label class="line"><input type="checkbox" id="ok">J’ai vérifié la classe, retiré les éléments confidentiels et vérifié que ces mesures peuvent être communiquées par messagerie professionnelle.</label><button id="save" disabled>Préparer le fichier Thunderbird (.eml)</button><p>Ouvrez le fichier dans Thunderbird. Si nécessaire, choisissez « Modifier comme un nouveau message ». Vérifiez le contenu puis saisissez vous-même l’adresse professionnelle du PP. Aucun envoi automatique. Supprimez le fichier après usage.</p></section>';
 }
 el('app').innerHTML=h;
 el('meeting').onchange=e=>{meeting=+e.target.value;S.cls='';S.off={};S.vig=false;render()};
 el('cls').onchange=e=>{S.cls=e.target.value;S.off={};S.vig=false;render()};
 const update=c?wireBatch55(c,gs):null;if(!g)return;
 if(!c){
  el('vig').onchange=e=>{S.vig=e.target.checked;render()};
  document.querySelectorAll('[data-e]').forEach(x=>x.onchange=()=>{S.off[x.dataset.e]=!x.checked;render()});
  el('pb').onclick=()=>{if(g.l.some(e=>!S.off[e.id]))doPrint(sheet(g,true))};return;
 }
 edit55(c,g,update)
}
async function load(){
 const seq=++generation;
 try{
  const tables=await Promise.all(['Eleves','Suivis','Personnels','Cellules'].map(k=>grist.docApi.fetchTable(k)));
  if(seq!==generation)return;
  const signature=JSON.stringify(tables);
  if(signature===S.signature)return;
  [S.eleves,S.suivis,S.pers,S.cells]=tables.map(toRows);
  {approved55.clear();if(meeting&&!by(closed(),meeting))meeting=0}
  if(!S.signature&&closed().length)meeting=closed()[0].id;S.signature=signature;S.off={};S.vig=false;render()
 }catch(err){if(seq===generation){approved55.clear();S.signature=null;el('app').textContent='Lecture impossible. Rechargez la page et vérifiez vos accès.'}}
}
grist.onRecords(load);load();
