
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
var S={eleves:[],suivis:[],acts:[],pers:[],par:[],days:14};
function pn(id){var p=by(S.pers,id);return p?p.Nom:'';}
function lastSv(e){var l=S.suivis.filter(function(s){return s.Eleve===e.id&&s.Est_dernier===true;});return l.length?l[0]:null;}
function body(){
  var n=nowS(),lim=n+S.days*86400,seuil=(S.par[0]&&S.par[0].Seuil_delai_veille_jours)||60;
  var ree=S.eleves.filter(function(e){return e.En_veille===true&&e.Reexamen_prevu&&e.Reexamen_prevu<=lim;}).sort(function(a,b){return a.Reexamen_prevu-b.Reexamen_prevu;});
  var acs=S.acts.filter(function(a){return a.Statut!=='Réalisée'&&a.Statut!=='Abandonnée'&&a.Echeance&&a.Echeance<=lim;}).sort(function(a,b){return a.Echeance-b.Echeance;});
  var lg=S.eleves.filter(function(e){return e.Alerte_delai===true;}).sort(function(a,b){return (b.Jours_en_veille||0)-(a.Jours_en_veille||0);});
  var h='<h1>Échéances de la cellule de veille</h1><p class="mut">État au '+dfr(n)+' · échéances jusqu’au '+dfr(lim)+' ('+S.days+' jours)</p>';
  h+='<h2>Réexamens échus ou à venir ('+ree.length+')</h2>'+tbl(['Élève','Classe','Réexamen','Retard','Statut','Responsable','Action décidée'],ree.map(function(e){var s=lastSv(e);var late=e.Reexamen_prevu<n?Math.floor((n-e.Reexamen_prevu)/86400)+' j':'';return [en(e),cl(e),dfr(e.Reexamen_prevu),late,s?s.Statut:'',s?pn(s.Responsable):'',s?(s.Action||''):''];}));
  h+='<h2>Actions à échéance ou en retard ('+acs.length+')</h2>'+tbl(['Action','Élève','Responsable','Échéance','Retard','Statut'],acs.map(function(a){var late=a.Echeance<n?Math.floor((n-a.Echeance)/86400)+' j':'';return [a.Description||'',en(by(S.eleves,a.Eleve)),pn(a.Responsable),dfr(a.Echeance),late,a.Statut||''];}));
  h+='<h2>Veilles dépassant '+seuil+' jours ('+lg.length+')</h2>'+tbl(['Élève','Classe','En veille depuis','Durée (jours)','Réexamen prévu'],lg.map(function(e){return [en(e),cl(e),dfr(e.Entree_en_veille),e.Jours_en_veille,dfr(e.Reexamen_prevu)||'non fixé'];}));
  var missing=S.eleves.filter(e=>e.En_veille===true&&!e.Reexamen_prevu);
  h+='<h2>Réexamens à programmer ('+missing.length+')</h2>'+tbl(['Élève','Classe','Responsable'],missing.map(e=>[en(e),cl(e),pn((lastSv(e)||{}).Responsable)||'À attribuer']));
  var gaps=S.acts.filter(a=>!['Réalisée','Abandonnée'].includes(a.Statut)&&(!a.Echeance||!a.Responsable));
  h+='<h2>Actions sans date ou sans responsable ('+gaps.length+')</h2>'+tbl(['Action','Responsable','Échéance'],gaps.map(a=>[a.Description,pn(a.Responsable)||'À attribuer',dfr(a.Echeance)||'À dater']));
  return h+CONF;
}
function shell(){
  document.getElementById('app').innerHTML='<div class="bar"><b>Échéances à imprimer</b><label>Horizon : <select id="dj"><option value="7">7 jours</option><option value="14" selected>14 jours</option><option value="30">30 jours</option><option value="60">60 jours</option></select></label><span class="sp"></span><button id="pb" type="button">Imprimer / Enregistrer en PDF</button></div><div class="prev" id="pv"></div>';
  upd();
}
function upd(){var pv=document.getElementById('pv');if(pv)pv.innerHTML='<style>'+pfx()+'</style><div class="pv">'+body()+'</div>';}
document.addEventListener('change',function(ev){if(ev.target.id==='dj'){S.days=+ev.target.value;upd();}});
document.addEventListener('click',function(ev){if(ev.target.id==='pb')doPrint(body());});
var ready=false;
function load(){return Promise.all(['Eleves','Suivis','Actions','Personnels','Parametres'].map(function(n){return grist.docApi.fetchTable(n);})).then(function(a){S.eleves=toRows(a[0]);S.suivis=toRows(a[1]);S.acts=toRows(a[2]);S.pers=toRows(a[3]);S.par=toRows(a[4]);if(!ready){ready=true;shell();}else{upd();}});}
grist.onRecords(function(){load();});
load();
