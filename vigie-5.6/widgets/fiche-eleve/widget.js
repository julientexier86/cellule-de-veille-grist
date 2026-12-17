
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
var S={eleves:[],suivis:[],cells:[],acts:[],sigs:[],pers:[],sel:null,q:'',conf:false};
function pn(id){var p=by(S.pers,id);return p?p.Nom:'';}
function body(){
  var e=by(S.eleves,S.sel);if(!e)return '';
  var h='<h1>'+esc(en(e))+'</h1><p class="mut">Classe '+esc(cl(e))+(e.Prof_principal?' · professeur principal : '+esc(e.Prof_principal):'')+'</p>';
  var st=[];
  if(e.En_veille===true){st.push('En veille'+(e.Entree_en_veille?' depuis le '+dfr(e.Entree_en_veille):'')+(typeof e.Jours_en_veille==='number'?' ('+e.Jours_en_veille+' jours)':''));}
  else{st.push('Pas en veille actuellement');}
  if(e.Reexamen_prevu)st.push('réexamen prévu le '+dfr(e.Reexamen_prevu));
  if(typeof e.Nb_episodes==='number'&&e.Nb_episodes>0)st.push(e.Nb_episodes+' épisode(s) de veille');
  h+='<p><b>Situation :</b> '+esc(st.join(' · '))+'</p>';
  var sv=S.suivis.filter(function(s){return s.Eleve===e.id;}).map(function(s){return {s:s,c:by(S.cells,s.Cellule)||{Numero:0}};}).sort(function(a,b){return a.c.Numero-b.c.Numero;});
  h+='<h2>Historique des suivis ('+sv.length+')</h2>';
  var heads=['Cellule de veille','Date','Statut','Motifs','Bilan','Objectif et action','Responsable','Réexamen'];if(S.conf)heads.push('Observations','Contact famille');
  h+=tbl(heads,sv.map(function(x){var s=x.s,r=['Cellule de veille '+x.c.Numero+' · '+(x.c.Phase||'À qualifier'),dfr(x.c.Date),s.Statut||'',s.Motifs||'',s.Bilan||'',((s.Objectif?s.Objectif+' — ':'')+(s.Action||'')),pn(s.Responsable),dfr(s.Reexamen)];if(S.conf){r.push(s.Observations||'',s.Contact_famille||'');}return r;}));
  var ac=S.acts.filter(function(a){return a.Eleve===e.id;});
  h+='<h2>Actions ('+ac.length+')</h2>'+tbl(['Action','Responsable','Échéance','Statut'],ac.map(function(a){return [a.Description||'',pn(a.Responsable),dfr(a.Echeance),a.Statut||''];}));
  var sg=S.sigs.filter(function(a){return a.Eleve===e.id;});
  var hs=['Date','Signalé par','Motifs','Statut'];if(S.conf)hs.push('Description');
  h+='<h2>Signalements ('+sg.length+')</h2>'+tbl(hs,sg.map(function(a){var r=[dfr(a.Date_signalement),pn(a.Signale_par),lst(a.Motifs).join(', '),a.Statut||''];if(S.conf)r.push(a.Description||'');return r;}));
  return h+CONF;
}
function shell(){
  document.getElementById('app').innerHTML='<div class="bar"><b>Fiche élève</b><input type="search" id="q" placeholder="Rechercher un élève (nom, prénom, classe)" size="34"><label><input type="checkbox" id="cf"> Inclure les champs confidentiels</label><span class="sp"></span><button id="pb" type="button">Imprimer / Enregistrer en PDF</button></div><div id="res" class="res"></div><div class="prev" id="pv"></div>';
  upd();
}
function upd(){
  var q=S.q.trim().toLowerCase(),r=document.getElementById('res'),pv=document.getElementById('pv');if(!r||!pv)return;
  var out=[];if(q.length>=2){for(var i=0;i<S.eleves.length&&out.length<8;i++){var e=S.eleves[i];if(!e.Nom2)continue;if((en(e)+' '+cl(e)).toLowerCase().indexOf(q)>=0)out.push(e);}}
  r.style.display=out.length?'block':'none';
  r.innerHTML=out.map(function(e){return '<button type="button" data-id="'+e.id+'">'+esc(en(e))+' — '+esc(cl(e))+'</button>';}).join('');
  pv.innerHTML=S.sel?'<style>'+pfx()+'</style><div class="pv">'+body()+'</div>':'<p>Recherchez un élève pour afficher son historique complet.</p>';
}
document.addEventListener('input',function(ev){if(ev.target.id==='q'){S.q=ev.target.value;upd();}});
document.addEventListener('change',function(ev){if(ev.target.id==='cf'){S.conf=ev.target.checked;upd();}});
document.addEventListener('click',function(ev){var t=ev.target;if(t.id==='pb'){if(S.sel)doPrint(body());return;}var id=t.getAttribute&&t.getAttribute('data-id');if(id){S.sel=+id;S.q='';var qi=document.getElementById('q');if(qi)qi.value='';upd();}});
var ready=false;
function load(){return Promise.all(['Eleves','Suivis','Cellules','Actions','Signalements','Personnels'].map(function(n){return grist.docApi.fetchTable(n);})).then(function(a){S.eleves=toRows(a[0]);S.suivis=toRows(a[1]);S.cells=toRows(a[2]);S.acts=toRows(a[3]);S.sigs=toRows(a[4]);S.pers=toRows(a[5]);if(!ready){ready=true;shell();}else{upd();}});}
grist.onRecords(function(){load();});
load();
