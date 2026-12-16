function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function toRows(t){var ks=Object.keys(t),n=(t.id||[]).length,out=[];for(var i=0;i<n;i++){var o={};for(var j=0;j<ks.length;j++){o[ks[j]]=t[ks[j]][i];}out.push(o);}return out;}
function lst(v){return (v&&v[0]==='L')?v.slice(1):[];}
function dfr(sec){if(typeof sec!=='number'||!sec)return '';var s=new Date(sec*1000).toISOString().slice(0,10);return s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4);}
function by(arr,id){for(var i=0;i<arr.length;i++){if(arr[i].id===id)return arr[i];}return null;}
function en(e){return e?(e.Identite||((e.Prenom2||'')+' '+(e.Nom2||'')).trim()):'';}
function cl(e){return e?(e.Classe_norm||e.Classe||''):'';}
var MOT=[['Apprentissage','Apprentissage'],['Comportement','Comportement'],['Absenteisme','Absentéisme / retards'],['Non_respect_regles','Non-respect des règles'],['Motivation','Motivation, investissement'],['Situation_perso','Situation perso. / environnement']];
grist.ready({requiredAccess:'full'});
var S={sig:[],el:[],ce:[],sv:[],pers:[],target:null,msg:'',err:''};
function isOpen(r){return r.Statut==='Nouveau'||r.Statut==="À l'ordre du jour";}
function ceLabel(c){return 'Cellule n°'+c.Numero+(c.Date?' du '+dfr(c.Date):'');}
function defaultTarget(){
  var now=Math.floor(Date.now()/1000)-86400,best=null;
  S.ce.slice().sort(function(a,b){return (a.Numero||0)-(b.Numero||0);}).forEach(function(c){if(!best&&c.Date&&c.Date>=now)best=c;});
  if(!best){S.ce.forEach(function(c){if(!best||(c.Numero||0)>(best.Numero||0))best=c;});}
  return best?best.id:null;
}
function pn(id){var p=by(S.pers,id);return p?p.Nom:'';}
function note(r){return '[Signalement du '+dfr(r.Date_signalement)+(r.Signale_par?' par '+pn(r.Signale_par):'')+'] '+(r.Description||'');}
function card(r){
  var e=by(S.el,r.Eleve),t=S.target,done=r.Cellule_integree?by(S.ce,r.Cellule_integree):null;
  var pills=lst(r.Motifs).map(function(m){return '<span class="pill">'+esc(m)+'</span>';}).join('');
  var st=r.Statut==='Nouveau'?'<span class="b new">Nouveau</span>':'<span class="b od">À l’ordre du jour'+(done?' · '+esc(ceLabel(done)):'')+'</span>';
  var already=done&&done.id===t;
  return '<div class="c"><div class="h"><b>'+esc(en(e))+'</b> <span class="mut">'+esc(cl(e))+'</span> '+st+'<span class="sp"></span><span class="mut">'+dfr(r.Date_signalement)+(r.Signale_par?' · '+esc(pn(r.Signale_par)):'')+'</span></div>'
    +(pills?'<div>'+pills+'</div>':'')+'<p>'+esc(r.Description||'').replace(/\n/g,'<br>')+'</p>'
    +'<div class="act"><button type="button" data-a="one" data-id="'+r.id+'"'+(!t||already?' disabled':'')+'>'+(already?'Déjà intégré à cette cellule':'Intégrer à la cellule sélectionnée')+'</button><button type="button" class="alt" data-a="close" data-id="'+r.id+'">Classer sans suite</button></div></div>';
}
function render(){
  var open=S.sig.filter(isOpen).sort(function(a,b){return (b.Date_signalement||0)-(a.Date_signalement||0);});
  var news=open.filter(function(r){return r.Statut==='Nouveau';});
  var opts=S.ce.slice().sort(function(a,b){return (b.Numero||0)-(a.Numero||0);}).map(function(c){return '<option value="'+c.id+'"'+(c.id===S.target?' selected':'')+'>'+esc(ceLabel(c))+'</option>';}).join('');
  var h='<div class="bar"><b>Signalements à traiter ('+open.length+')</b><span class="sp"></span><label>Intégrer à : <select id="ce">'+(opts||'<option value="">Aucune cellule</option>')+'</select></label><button type="button" class="alt" data-a="newce">Nouvelle cellule</button><button type="button" data-a="all"'+(news.length&&S.target?'':' disabled')+'>Tout intégrer ('+news.length+' nouveau'+(news.length>1?'x':'')+')</button></div>';
  if(S.msg)h+='<div class="ok">'+esc(S.msg)+'</div>';
  if(S.err)h+='<div class="err">'+esc(S.err)+'</div>';
  h+=open.length?open.map(card).join(''):'<p class="mut">Aucun signalement en attente.</p>';
  document.getElementById('app').innerHTML=h;
}
function plan(list){
  var acts=[],g={};
  list.forEach(function(r){(g[r.Eleve]=g[r.Eleve]||[]).push(r);});
  Object.keys(g).forEach(function(k){
    var el=+k,rs=g[k],txt=rs.map(note).join('\n'),mot={},labels=[];
    rs.forEach(function(r){lst(r.Motifs).forEach(function(m){labels.push(m);});});
    MOT.forEach(function(p){if(labels.some(function(l){return String(l).toLowerCase().slice(0,5)===p[1].toLowerCase().slice(0,5);}))mot[p[0]]=true;});
    var ex=null;S.sv.forEach(function(s){if(s.Cellule===S.target&&s.Eleve===el)ex=s;});
    if(ex){var f={Observations:(ex.Observations?ex.Observations+'\n':'')+txt};for(var m in mot)f[m]=true;acts.push(['UpdateRecord','Suivis',ex.id,f]);}
    else{var f2={Cellule:S.target,Eleve:el,Observations:txt};for(var m2 in mot)f2[m2]=true;acts.push(['AddRecord','Suivis',null,f2]);}
    rs.forEach(function(r){acts.push(['UpdateRecord','Signalements',r.id,{Statut:"À l'ordre du jour",Cellule_integree:S.target}]);});
  });
  return acts;
}
function run(acts,okMsg){
  S.err='';S.msg='';
  return grist.docApi.applyUserActions(acts).then(function(){S.msg=okMsg;return load();}).catch(function(e){S.err='Échec : '+(e&&e.message?e.message:e);render();});
}
document.addEventListener('change',function(ev){if(ev.target.id==='ce'){S.target=+ev.target.value||null;S.msg='';render();}});
document.addEventListener('click',function(ev){
  var b=ev.target.closest?ev.target.closest('button'):null;if(!b||b.disabled)return;var a=b.getAttribute('data-a'),id=+b.getAttribute('data-id');
  var c=by(S.ce,S.target);
  if((a==='one'||a==='all')&&!c){S.err='Sélectionnez une séance ouverte.';render();return}
  if(a==='one'){var r=by(S.sig,id);if(r&&S.target)run(plan([r]),'Signalement intégré à la '+ceLabel(c).toLowerCase()+'.');}
  else if(a==='all'){var l=S.sig.filter(function(r){return r.Statut==='Nouveau';});if(l.length&&S.target)run(plan(l),l.length+' signalement'+(l.length>1?'s':'')+' intégré'+(l.length>1?'s':'')+' à la '+ceLabel(c).toLowerCase()+'.');}
  else if(a==='close'){run([['UpdateRecord','Signalements',id,{Statut:'Classé'}]],'Signalement classé sans suite.');}
  else if(a==='newce'){var mx=0;S.allCells.forEach(function(x){if((x.Numero||0)>mx)mx=x.Numero;});grist.docApi.applyUserActions([['AddRecord','Cellules',null,{Numero:mx+1,Phase:'En préparation'}]]).then(function(res){S.target=res.retValues[0];S.msg='Cellule n°'+(mx+1)+' créée : renseignez sa date dans « VIGIE · Accueil → 03 Conduire ».';return load();});}
});
var ready=false;
function load(){return Promise.all(['Signalements','Eleves','Cellules','Suivis','Personnels'].map(function(n){return grist.docApi.fetchTable(n);})).then(function(a){S.sig=toRows(a[0]);S.el=toRows(a[1]);S.allCells=toRows(a[2]);S.ce=S.allCells.filter(c=>c.Phase==="En préparation"||c.Phase==="En cours");S.sv=toRows(a[3]);S.pers=toRows(a[4]);if(!S.target||!by(S.ce,S.target))S.target=defaultTarget();render();});}
grist.onRecords(function(){if(!ready){ready=true;}load();});
load();
