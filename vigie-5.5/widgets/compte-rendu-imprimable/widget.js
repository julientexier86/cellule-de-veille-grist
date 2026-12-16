
grist.ready({requiredAccess:'full'});
var S={cells:[],eleves:[],suivis:[],pers:[],acts:[],cid:null,conf:false};
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function toRows(t){var ks=Object.keys(t),n=(t.id||[]).length,out=[];for(var i=0;i<n;i++){var o={};for(var j=0;j<ks.length;j++){o[ks[j]]=t[ks[j]][i];}out.push(o);}return out;}
function lst(v){return (v&&v[0]==='L')?v.slice(1):[];}
function dfr(sec){if(typeof sec!=='number'||!sec)return '';var s=new Date(sec*1000).toISOString().slice(0,10);return s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4);}
function by(arr,id){for(var i=0;i<arr.length;i++){if(arr[i].id===id)return arr[i];}return null;}
function pn(id){var p=by(S.pers,id);return p?p.Nom:'';}
function en(e){return e?(e.Identite||((e.Prenom2||'')+' '+(e.Nom2||'')).trim()):'';}
var CSS='body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;color:#111;margin:18mm 14mm}h1{font-size:18pt;margin:0 0 4px}h2{font-size:13pt;margin:18px 0 6px}p{margin:3px 0}table{border-collapse:collapse;width:100%;font-size:9.5pt}th,td{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top}th{background:#E8EAF6}.mut{color:#555}.conf{margin-top:18px;font-size:9pt;color:#555;border-top:1px solid #999;padding-top:6px}';
var PG='@page{size:A4 landscape;margin:10mm}';
function body(){
  var c=by(S.cells,S.cid);if(!c)return '<p>Aucune cellule.</p>';
  var rows=S.suivis.filter(function(s){return s.Cellule===c.id;}).map(function(s){var e=by(S.eleves,s.Eleve);return {s:s,e:e,k:((e&&e.Classe_norm)||'')+' '+en(e)};}).sort(function(a,b){return a.k<b.k?-1:a.k>b.k?1:0;});
  var h=(['Clôturée','Historique'].includes(c.Phase)&&c.Date?'':'<p><b>Document de travail · '+esc(c.Phase||'À qualifier')+'</b></p>')+'<h1>Cellule de veille n°'+c.Numero+'</h1><p class="mut">Établissement scolaire · séance du '+(dfr(c.Date)||'date à renseigner')+(lst(c.Niveaux).length?' · niveaux '+esc(lst(c.Niveaux).join(', ')):'')+'</p>';
  h+='<p><b>Présents :</b> '+(lst(c.Presents).map(pn).join(', ')||'—')+'</p><p><b>Excusés :</b> '+(lst(c.Excuses).map(pn).join(', ')||'—')+'</p>';
  h+='<h2>Situation des élèves examinés ('+rows.length+')</h2><table><tr><th>Élève</th><th>Classe</th><th>Statut</th><th>Motifs</th><th>Bilan</th><th>Objectif et action décidée</th><th>Responsable</th><th>Réexamen</th>'+(S.conf?'<th>Observations</th>':'')+'</tr>';
  rows.forEach(function(r){var s=r.s;h+='<tr><td>'+esc(en(r.e))+'</td><td>'+esc(r.e?(r.e.Classe_norm||r.e.Classe):'')+'</td><td>'+esc(s.Statut)+'</td><td>'+esc(s.Motifs)+'</td><td>'+esc(s.Bilan)+'</td><td>'+(s.Objectif?'<i>'+esc(s.Objectif)+'</i><br>':'')+esc(s.Action)+'</td><td>'+esc(pn(s.Responsable))+'</td><td>'+esc(dfr(s.Reexamen))+'</td>'+(S.conf?'<td>'+esc(s.Observations)+'</td>':'')+'</tr>';});
  h+='</table>';
  var ac=S.acts.filter(function(a){return a.Cellule===c.id;});
  h+='<h2>Actions décidées ('+ac.length+')</h2>';
  if(ac.length){h+='<table><tr><th>Action</th><th>Élève</th><th>Responsable</th><th>Échéance</th><th>Statut</th></tr>';ac.forEach(function(a){h+='<tr><td>'+esc(a.Description)+'</td><td>'+esc(en(by(S.eleves,a.Eleve)))+'</td><td>'+esc(pn(a.Responsable))+'</td><td>'+esc(dfr(a.Echeance))+'</td><td>'+esc(a.Statut)+'</td></tr>';});h+='</table>';}else{h+='<p class="mut">Aucune action enregistrée.</p>';}
  h+='<p class="conf">Document confidentiel, destiné aux membres de la cellule de veille. Ne pas diffuser en dehors de l’établissement.</p>';
  return h;
}
function render(){
  var opts=S.cells.map(function(x){return '<option value="'+x.id+'"'+(x.id===S.cid?' selected':'')+'>Cellule de veille '+x.Numero+(x.Date?' · '+dfr(x.Date):'')+'</option>';}).join('');
  document.getElementById('app').innerHTML='<div class="bar"><b>Compte rendu imprimable</b><select id="cs">'+opts+'</select><label><input type="checkbox" id="cf"'+(S.conf?' checked':'')+'> Inclure les observations (confidentiel)</label><span class="sp"></span><button id="pb" type="button">Imprimer / Enregistrer en PDF</button></div><div class="prev"><style>'+CSS.replace('body{','.pv{')+'</style><div class="pv">'+body()+'</div></div>';
}
function doPrint(){
  var L=String.fromCharCode(60);
  var html=L+'!doctype html>'+L+'html>'+L+'head>'+L+'meta charset="utf-8">'+L+'title>Compte rendu Cellule de veille'+L+'/title>'+L+'style>'+CSS+PG+L+'/style>'+L+'/head>'+L+'body>'+body()+L+'/body>'+L+'/html>';
  var w=null;try{w=window.open('','_blank');}catch(e){w=null;}
  if(w){w.document.open();w.document.write(html);w.document.close();w.focus();setTimeout(function(){w.print();},400);}
  else{try{window.print();}catch(e2){document.getElementById('app').insertAdjacentHTML('afterbegin','<div class="err">Impression bloquée : autorisez les fenêtres surgissantes pour ce site.</div>');}}
}
document.addEventListener('change',function(ev){var t=ev.target;if(t.id==='cs'){S.cid=+t.value;render();}else if(t.id==='cf'){S.conf=t.checked;render();}});
document.addEventListener('click',function(ev){if(ev.target&&ev.target.id==='pb'){doPrint();}});
function load(){return Promise.all(['Cellules','Eleves','Suivis','Personnels','Actions'].map(function(n){return grist.docApi.fetchTable(n);})).then(function(a){
  S.cells=toRows(a[0]).filter(function(c){return c.Numero;}).sort(function(x,y){return x.Numero-y.Numero;});S.eleves=toRows(a[1]);S.suivis=toRows(a[2]);S.pers=toRows(a[3]);S.acts=toRows(a[4]);
  if(!S.cid||!by(S.cells,S.cid)){var best=null;S.cells.forEach(function(c){if(['Clôturée','Historique'].includes(c.Phase)&&c.Date&&S.suivis.some(function(s){return s.Cellule===c.id;}))best=c.id;});S.cid=best||(S.cells.length?S.cells[S.cells.length-1].id:null);}render();});}
grist.onRecords(function(){load();});
load();
