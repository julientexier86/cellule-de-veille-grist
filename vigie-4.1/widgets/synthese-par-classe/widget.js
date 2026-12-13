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
  var rows=g.l.filter(function(e){return !S.off[e.id];}).map(function(e){var s=lastSv(e);return '<tr><td><b>'+esc(en(e))+'</b></td><td>'+esc(dfr(e.Entree_en_veille))+'</td><td>'+esc(motifsOf(s))+'</td><td>'+esc(s?(s.Objectif||''):'')+'</td><td>'+esc(s?(s.Action||''):'')+'</td><td>'+esc(dfr(e.Reexamen_prevu))+'</td></tr>';}).join('');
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
function render(){
  var gs=groups(),sel=gs.filter(function(g){return !S.cls||g.c===S.cls;});
  var opts='<option value="">Toutes les classes ('+gs.length+')</option>'+gs.map(function(g){return '<option value="'+esc(g.c)+'"'+(g.c===S.cls?' selected':'')+'>'+esc(g.c)+' ('+g.l.length+')</option>';}).join('');
  var h='<div class="bar"><b>Synthèse pour les professeurs principaux</b><label>Classe : <select id="cls">'+opts+'</select></label><label><input type="checkbox" id="vig"'+(S.vig?' checked':'')+'> Indiquer un point de vigilance « autre » (sans détail)</label><span class="sp"></span><button id="pb" type="button">Imprimer / Enregistrer en PDF</button></div>';
  h+='<div class="chk"><b>Relecture avant remise :</b> décochez un élève pour le retirer de la feuille. Les textes « objectif » et « mesures » sont repris tels que saisis : vérifiez qu’ils ne contiennent rien qui relève de la vie privée ou du secret médical ou social.</div>';
  h+=sel.map(function(g){return '<div class="cls"><div class="ct">Classe '+esc(g.c)+' · '+esc(g.pp||'prof. principal à renseigner')+'</div>'+g.l.map(function(e){return '<label class="el"><input type="checkbox" data-e="'+e.id+'"'+(S.off[e.id]?'':' checked')+'> '+esc(en(e))+'</label>';}).join('')+'</div>';}).join('');
  h+='<div class="prev">'+sel.map(function(g){return sheet(g,false);}).join('')+'</div>';
  document.getElementById('app').innerHTML=h;
}
document.addEventListener('change',function(ev){var t=ev.target;
  if(t.id==='cls'){S.cls=t.value;render();}
  else if(t.id==='vig'){S.vig=t.checked;render();}
  else if(t.getAttribute&&t.getAttribute('data-e')){S.off[+t.getAttribute('data-e')]=!t.checked;render();}
});
document.addEventListener('click',function(ev){if(ev.target.id==='pb'){var gs=groups().filter(function(g){return !S.cls||g.c===S.cls;});doPrint(gs.map(function(g){return sheet(g,true);}).join(''));}});
var ready=false;
function load(){return Promise.all(['Eleves','Suivis','Personnels'].map(function(n){return grist.docApi.fetchTable(n);})).then(function(a){S.eleves=toRows(a[0]);S.suivis=toRows(a[1]);S.pers=toRows(a[2]);if(!ready){ready=true;}render();});}
grist.onRecords(function(){load();});
load();
