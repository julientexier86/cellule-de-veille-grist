
grist.ready({requiredAccess:'full'});
var STAT=['À suivre','Suivi en cours','Amélioration','Levée de veille'];
var REAL=['Réalisée','Partiellement','Non réalisée','Sans objet'];
var SIG=['Non concerné','À faire','Fait'];
var MOT=[['Apprentissage','Apprentissage'],['Comportement','Comportement'],['Absenteisme','Absentéisme / retards'],['Non_respect_regles','Non-respect des règles'],['Motivation','Motivation, investissement'],['Situation_perso','Situation perso. / environnement']];
var NIV=['6e','5e','4e','3e'];
var S={actions:[],cells:[],eleves:[],suivis:[],pers:[],cellId:null,sel:null,step:1,panel:null,q:'',extra:{},form:null,msg:'',err:''};
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function toRows(t){var ks=Object.keys(t),n=(t.id||[]).length,out=[];for(var i=0;i<n;i++){var o={};for(var j=0;j<ks.length;j++){o[ks[j]]=t[ks[j]][i];}out.push(o);}return out;}
function lst(v){return (v&&v[0]==='L')?v.slice(1):[];}
function dstr(sec){return (typeof sec==='number'&&sec)?new Date(sec*1000).toISOString().slice(0,10):'';}
function dfr(sec){var s=dstr(sec);return s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'';}
function dsec(str){if(!str)return null;var p=str.split('-');return Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/1000);}
function nowSec(){return Math.floor(Date.now()/1000);}
function num(v){return typeof v==='number'?v:0;}
function cellById(id){for(var i=0;i<S.cells.length;i++){if(S.cells[i].id===id)return S.cells[i];}return null;}
function eleveById(id){for(var i=0;i<S.eleves.length;i++){if(S.eleves[i].id===id)return S.eleves[i];}return null;}
function persName(id){for(var i=0;i<S.pers.length;i++){if(S.pers[i].id===id)return S.pers[i].Nom;}return '';}
function suiviOf(eid,cid){for(var i=0;i<S.suivis.length;i++){var s=S.suivis[i];if(s.Eleve===eid&&s.Cellule===cid)return s;}return null;}
function hist(eid){var out=[];S.suivis.forEach(function(s){if(s.Eleve===eid){var c=cellById(s.Cellule);if(c)out.push({s:s,c:c});}});out.sort(function(a,b){return a.c.Numero-b.c.Numero;});return out;}
function prevSuivi(eid){var cur=cellById(S.cellId);if(!cur)return null;var h=hist(eid).filter(function(x){return x.c.Numero<cur.Numero&&['Clôturée','Historique'].includes(x.c.Phase)&&x.c.Date&&x.s.Statut;});return h.length?h[h.length-1]:null;}
function stK(s){return s==='Levée de veille'?'gry':s==='Amélioration'?'grn':s==='Suivi en cours'?'blu':s==='À suivre'?'org':'gry';}
function ident(e){return e.Identite||((e.Prenom2||'')+' '+(e.Nom2||'')).trim();}
function prio(e){
  if(num(e.Nb_signalements_ouverts)>0)return 0;
  if(e.Alerte_delai===true)return 1;
  if(e.Reexamen_prevu&&e.Reexamen_prevu<=nowSec())return 2;
  if(e.Reexamen_proche===true)return 3;
  if(e.En_veille===true&&!e.Reexamen_prevu)return 5;
  return 4;
}
function reasonOf(e){
  var parts=[];
  if(e.Alerte_delai===true)parts.push('Veille de '+num(e.Jours_en_veille)+' jours');
  if(typeof e.Raison_ordre_du_jour==='string'&&e.Raison_ordre_du_jour)parts.push(e.Raison_ordre_du_jour);
  return parts.length?parts.join(' · '):'Ajouté manuellement';
}
function pk(p){return p<=1?'red':p<=3?'org':p===4?'blu':'gry';}
function completeDecision(s,c=cellById(S.cellId)){
 return !!(s&&s.Eleve&&STAT.includes(s.Statut)&&(s.Reexamen==null||s.Reexamen===''||s.Reexamen===0||(Number.isFinite(s.Reexamen)&&c&&s.Reexamen>=c.Date)))
}
function candidates(){
  var cid=S.cellId,out=[];
  S.eleves.forEach(function(e){
    if(!e.Nom2)return;
    var done=completeDecision(suiviOf(e.id,cid));
    if(suiviOf(e.id,cid)||(!['Clôturée','Historique'].includes((cellById(cid)||{}).Phase)&&(e.A_examiner===true||S.extra[e.id])))out.push({e:e,done:done,p:prio(e)});
  });
  out.sort(function(a,b){if(a.done!==b.done)return a.done?1:-1;if(a.p!==b.p)return a.p-b.p;return num(b.e.Jours_en_veille)-num(a.e.Jours_en_veille);});
  return out;
}
function initForm(eid){
  var s=suiviOf(eid,S.cellId),b=s||{},f={},pv=prevSuivi(eid);
  f.original3=s;f._id=s?s.id:null;
  ['Realisee','Bilan','Observations','Objectif','Action','Critere_levee','Contact_famille','Accompagnement','Signalement_absenteisme'].forEach(function(k){f[k]=(typeof b[k]==='string')?b[k]:'';});
  MOT.forEach(function(m){f[m[0]]=b[m[0]]===true;});
  f.Responsable=num(b.Responsable);
  f.Reexamen=dstr(b.Reexamen);
  f.Statut=b.Statut||'';f.newActs=[];f.draft={d:'',r:0,e:''};
  return f;
}
function pick(id){S.sel=id;S.step=1;S.msg='';S.err='';S.form=initForm(id);render();}
function load(){
  return Promise.all(['Cellules','Eleves','Suivis','Personnels','Actions'].map(function(n){return grist.docApi.fetchTable(n);})).then(function(a){
    if(!a[0].Phase)throw Error('Colonne Cellules.Phase manquante');S.cells=toRows(a[0]).filter(function(c){return c.Numero;}).sort(function(x,y){return x.Numero-y.Numero;});
    S.eleves=toRows(a[1]);S.suivis=toRows(a[2]);S.actions=toRows(a[4]);
    S.pers=toRows(a[3]).filter(function(p){return p.Nom&&p.Actif!==false;});
    if(!S.cellId||!cellById(S.cellId))S.cellId=S.cells.length?S.cells[S.cells.length-1].id:null;
    render();
  });
}
function pill(act,k,v,label,on){return '<button type="button" class="pill'+(on?' on':'')+'" data-act="'+act+'" data-k="'+esc(k)+'" data-v="'+esc(v)+'">'+esc(label)+'</button>';}
function fld(label,inner,full){return '<div'+(full?' style="grid-column:1 / -1"':'')+'><div class="fl">'+esc(label)+'</div>'+inner+'</div>';}
function tarea(k,rows){return '<textarea class="fld" rows="'+rows+'" data-f="'+k+'">'+esc(S.form[k])+'</textarea>';}
function inp(k,type){return '<input class="fld" type="'+(type||'text')+'" data-f="'+k+'" value="'+esc(S.form[k])+'">';}
function headerHtml(){
  var c=cellById(S.cellId),opts=S.cells.map(function(x){return '<option value="'+x.id+'"'+(x.id===S.cellId?' selected':'')+'>CVE '+x.Numero+(x.Date?' · '+dfr(x.Date):'')+'</option>';}).join('');
  var info='';
  if(c){info='CVE '+c.Numero+' · '+(c.Date?dfr(c.Date):'date à renseigner')+' · '+lst(c.Presents).length+' présent(s)'+(lst(c.Excuses).length?' · '+lst(c.Excuses).length+' excusé(s)':'');}
  return '<div class="top"><h1>Saisie en séance</h1><select id="cellsel" class="fld sm">'+opts+'</select><span class="chip blu big">'+esc(info)+'</span><span class="sp"></span><button type="button" class="btn2" data-act="pedit">Modifier la cellule</button><button type="button" class="btn2" data-act="pnew">Nouvelle cellule</button></div>';
}
function panelHtml(){
  var p=S.panel;if(!p)return '';
  function checks(key,list,sel){return list.map(function(x){var id=x.id!==undefined?x.id:x,lab=x.Nom!==undefined?x.Nom:x;return '<button type="button" class="pill'+(sel.indexOf(id)>=0?' on':'')+'" data-act="ptog" data-k="'+key+'" data-v="'+esc(id)+'">'+esc(lab)+'</button>';}).join('');}
  return '<div class="card pad"><b>'+(p.mode==='new'?'Nouvelle cellule de veille':'Modifier la cellule')+'</b><div class="grid2"><div><div class="fl">Date</div><input class="fld" type="date" data-p="date" value="'+esc(p.date)+'"></div></div>'
   +'<div class="fl" style="margin-top:12px">Niveaux concernés</div><div class="pills">'+checks('niv',NIV,p.niv)+'</div>'
   +'<div class="fl" style="margin-top:12px">Présents</div><div class="pills">'+checks('pres',S.pers,p.pres)+'</div>'
   +'<div class="fl" style="margin-top:12px">Excusés</div><div class="pills">'+checks('exc',S.pers,p.exc)+'</div>'
   +'<div class="row" style="margin-top:14px"><button type="button" class="btn" data-act="psave">Enregistrer la cellule</button><button type="button" class="btn2" data-act="pcancel">Annuler</button></div></div>';
}
function listHtml(){
  var cand=candidates(),todo=cand.filter(function(x){return !x.done;}).length;
  var items=cand.map(function(x){
    var e=x.e;
    return '<button type="button" class="stu'+(S.sel===e.id?' cur':'')+'" data-act="pick" data-id="'+e.id+'"><div class="r"><b>'+(x.done?'✓ ':'')+esc(ident(e))+'</b><span class="lab">'+esc(e.Classe_norm||e.Classe||'')+'</span></div><div style="margin-top:4px">'+(x.done?'<span class="chip grn">Traité en CVE</span>':'<span class="chip '+pk(x.p)+'">'+esc(reasonOf(e))+'</span>')+'</div></button>';
  }).join('');
  return '<div class="card" style="overflow:hidden"><div class="pad"><b>'+todo+' élève(s) à examiner</b><div class="lab">triés par priorité</div></div>'
   +'<div class="srch"><input class="fld" type="search" placeholder="Ajouter un autre élève : nom ou classe" data-q="1" value="'+esc(S.q)+'"><div id="sres"></div></div>'
   +'<div class="lst">'+(items||'<div class="pad lab">'+(S.eleves.length===0?'Aucun élève dans la base : importez la liste dans la page « Base élèves » (voir le mode d’emploi).':'Aucun élève à examiner.')+'</div>')+'</div></div>';
}
function searchHtml(){
  var q=S.q.trim().toLowerCase();if(q.length<2)return '';
  var out=[];
  for(var i=0;i<S.eleves.length&&out.length<8;i++){var e=S.eleves[i];if(!e.Nom2)continue;var hay=(ident(e)+' '+(e.Classe_norm||e.Classe||'')).toLowerCase();if(hay.indexOf(q)>=0)out.push(e);}
  return out.map(function(e){return '<button type="button" class="stu" data-act="add" data-id="'+e.id+'"><b>'+esc(ident(e))+'</b> <span class="lab">'+esc(e.Classe_norm||e.Classe||'')+'</span></button>';}).join('')||'<div class="pad lab">Aucun résultat.</div>';
}
function actionsHtml(eid){
  var s=suiviOf(eid,S.cellId),ex=s?S.actions.filter(function(a){return a.Suivi===s.id;}):[],f=S.form;
  var rows=ex.map(function(a){return '<div class="actr"><span>'+esc(a.Description)+'</span><span class="lab">'+esc(persName(a.Responsable)||'—')+(a.Echeance?' · '+dfr(a.Echeance):'')+' · '+esc(a.Statut||'')+'</span></div>';}).join('');
  var nw=f.newActs.map(function(a,i){return '<div class="actr new"><span>'+esc(a.d)+'</span><span class="lab">'+esc(persName(a.r)||'—')+(a.e?' · '+dfr(dsec(a.e)):'')+' · à créer</span><button type="button" class="btn2 xs" data-act="delact" data-v="'+i+'">Retirer</button></div>';}).join('');
  return '<div class="fl" style="margin-top:18px">Actions à engager</div>'+((rows||nw)?rows+nw:'<div class="lab">Aucune action pour l’instant.</div>')
   +'<div class="grid2" style="margin-top:10px"><div style="grid-column:1 / -1"><input class="fld" placeholder="Nouvelle action (ex. rencontre avec la famille)" data-n="d" value="'+esc(f.draft.d)+'"></div>'
   +'<div><select class="fld" data-n="r"><option value="0">Responsable</option>'+S.pers.map(function(p){return '<option value="'+p.id+'"'+(f.draft.r===p.id?' selected':'')+'>'+esc(p.Nom)+'</option>';}).join('')+'</select></div>'
   +'<div><input class="fld" type="date" data-n="e" value="'+esc(f.draft.e)+'"></div></div>'
   +'<div class="row" style="margin-top:8px"><button type="button" class="btn2" data-act="addact">+ Ajouter l’action</button></div>';
}
function formHtml(){
  var e=eleveById(S.sel);if(!e)return '<div class="card pad lab" style="padding:28px">'+(S.cells.length===0?'Bienvenue. Cliquez sur « Nouvelle cellule » pour ouvrir la première séance, puis choisissez un élève dans la liste.':'Choisissez un élève dans la liste pour commencer son suivi.')+'</div>';
  var h=hist(e.id),chips=h.map(function(x){return '<span class="chip '+stK(x.s.Statut)+'">CVE '+x.c.Numero+' · '+esc(x.s.Statut||'—')+'</span>';}).join(' ');
  var since=(e.En_veille===true&&e.Entree_en_veille)?' · en veille depuis le '+dfr(e.Entree_en_veille)+' ('+num(e.Jours_en_veille)+' jours)':'';
  var pv=prevSuivi(e.id),pvTxt=pv?('<b>Décision précédente (CVE '+pv.c.Numero+') :</b> '+esc(pv.s.Action||'aucune action notée')+(pv.s.Responsable?' · '+esc(persName(pv.s.Responsable)):'')+(pv.s.Reexamen?' · réexamen prévu le '+dfr(pv.s.Reexamen):'')):'Première inscription en cellule de veille.';
  var sig=num(e.Nb_signalements_ouverts)>0?'<div class="warn">Signalement en attente pour cet élève (voir la page « 4 · Signalements »).</div>':'';
  var f=S.form,steps=['1 · Faire le bilan','2 · Décider','3 · Organiser'].map(function(t,i){return '<button type="button" class="stp'+(S.step===i+1?' on':'')+'" data-act="step" data-v="'+(i+1)+'">'+t+'</button>';}).join('');
  var body='';
  if(S.step===1){
    body='<div class="grid2">'
     +(pv?fld('Décision précédente réalisée ?','<div class="pills">'+REAL.map(function(r){return pill('set','Realisee',r,r,f.Realisee===r);}).join('')+'</div>',true):'')
     +fld('Bilan, effet constaté',tarea('Bilan',3),true)
     +fld('Motifs de repérage','<div class="pills">'+MOT.map(function(m){return '<button type="button" class="pill'+(f[m[0]]?' on':'')+'" data-act="tog" data-k="'+m[0]+'">'+esc(m[1])+'</button>';}).join('')+'</div>',true)
     +fld('Observations (faits, motif d\'inscription)',tarea('Observations',3),true)+'</div>';
  }else if(S.step===2){
    var needDate=f.Statut!=='Levée de veille';
    body='<div class="grid2">'
     +fld('Statut · à choisir avant la clôture','<div class="pills">'+STAT.map(function(r){return pill('set','Statut',r,r,f.Statut===r);}).join('')+'</div>',true)
     +fld('Objectif visé (mesurable)',inp('Objectif'),true)
     +'<label style="grid-column:1/-1;display:block;padding:14px;background:#eef5ff;border-left:5px solid #124797;border-radius:6px;color:#102f61"><strong style="display:block;font-size:16px;font-weight:800">Décision prise · Mesures reprises dans le compte rendu du PP</strong><span style="display:block;margin:6px 0 10px">Dans le mail au professeur principal, seul ce texte accompagne le nom de l’élève. Gardez les notes internes dans le bilan.</span>'+tarea('Action',3).replace('<textarea','<textarea style="font-weight:700;color:#102f61"')+'</label>'
     +fld('Inscrire cette décision au registre des actions ?', '<select class="fld" data-f="tracking"><option value="">Facultatif · aucune tâche par défaut</option><option value="yes" '+(f.tracking==='yes'?'selected':'')+'>Oui, avec le responsable indiqué</option><option value="no" '+(f.tracking==='no'?'selected':'')+'>Non, aucune nouvelle tâche</option></select>',true)
     +fld('Échéance de la tâche si oui',inp('due','date'))
     +fld('Responsable','<select class="fld" data-f="Responsable"><option value="0">—</option>'+S.pers.map(function(p){return '<option value="'+p.id+'"'+(f.Responsable===p.id?' selected':'')+'>'+esc(p.Nom)+'</option>';}).join('')+'</select>')
     +fld(needDate?'Réexamen · laisser vide pour la prochaine cellule':'Réexamen facultatif','<input class="fld" type="date" data-f="Reexamen" value="'+esc(f.Reexamen)+'">')
     +fld('Critère de levée de veille',inp('Critere_levee'),true)+'</div>';
  }else{
    body='<div class="grid2">'
     +fld('Contact avec la famille (AS, PsyEN, CPE, CE…)',tarea('Contact_famille',2),true)
     +fld('Accompagnement pédagogique en place (PPRE, tutorat, dispositifs…)',tarea('Accompagnement',2),true)
     +fld('Signalement absentéisme','<div class="pills">'+SIG.map(function(r){return pill('set','Signalement_absenteisme',r,r,f.Signalement_absenteisme===r);}).join('')+'</div>',true)+'</div>'+actionsHtml(e.id);
  }
  var nav=(S.step>1?'<button type="button" class="btn2" data-act="step" data-v="'+(S.step-1)+'">← Précédent</button>':'')+(S.step<3?'<button type="button" class="btn2" data-act="step" data-v="'+(S.step+1)+'">Suivant →</button>':'');
  return '<div class="card pad"><div class="r"><div><div class="nm">'+esc(ident(e))+'</div><div class="lab">'+esc(e.Classe_norm||e.Classe||'')+(e.Prof_principal?' · '+esc(e.Prof_principal)+' (PP)':'')+since+'</div></div><div>'+chips+'</div></div>'
   +'<div class="prev">'+pvTxt+'</div>'+sig
   +'<div class="steps">'+steps+'</div>'+body
   
   +'<div class="bar">'+(S.err?'<div class="errb">'+esc(S.err)+'</div>':'')+(S.msg?'<div class="okb">'+esc(S.msg)+'</div>':'')+(!f.Statut?'<p>Sans statut, la fiche reste en brouillon. Vous pouvez l’enregistrer dès maintenant.</p>':'')+'<div class="row" style="flex-wrap:wrap">'+nav+'<span class="sp"></span><button type="button" class="btn" data-act="save" data-v="next">Enregistrer et passer au suivant</button><button type="button" class="btn2" data-act="save" data-v="stay">'+(f.Statut?'Enregistrer':'Enregistrer le brouillon')+'</button></div></div></div>';
}
function render(){if(window.vigRefresh)window.vigRefresh();
  var app=document.getElementById('app');if(!app)return;
  app.innerHTML=headerHtml()+nav3()+panelHtml()+'<div class="cols"><div class="colL">'+listHtml()+'</div><div class="colR">'+formHtml()+'</div></div>';
  var r=document.getElementById('sres');if(r)r.innerHTML=searchHtml();
}
function renderSearch(){var r=document.getElementById('sres');if(r)r.innerHTML=searchHtml();}
function openPanel(mode){
  var c=cellById(S.cellId);
  if(mode==='edit'&&c){S.panel={mode:'edit',date:dstr(c.Date),niv:lst(c.Niveaux),pres:lst(c.Presents),exc:lst(c.Excuses)};}
  else{S.panel={mode:'new',date:dstr(nowSec()),niv:NIV.slice(),pres:[],exc:[]};}
  render();
}
function saveCell(){
  var p=S.panel;if(!p)return;
  if(p.mode==='edit'&&['Clôturée','Historique'].includes(cellById(S.cellId).Phase)){alert('Rouvrir la séance avant modification.');return}
  if(p.pres.some(x=>p.exc.includes(x))){alert('Un participant ne peut pas être présent et excusé.');return}
  if(p.mode==='edit'&&cellById(S.cellId).Phase==='En cours'&&(!p.pres.length||!p.date)){alert('Date et présences obligatoires.');return}
  var o={Date:dsec(p.date),Niveaux:['L'].concat(p.niv),Presents:['L'].concat(p.pres),Excuses:['L'].concat(p.exc)},act;
  if(p.mode==='edit'){act=['UpdateRecord','Cellules',S.cellId,o];}
  else{o.Phase='En préparation';o.Numero=(S.cells.length?S.cells[S.cells.length-1].Numero:0)+1;act=['AddRecord','Cellules',null,o];}
  grist.docApi.applyUserActions([act]).then(function(r){
    if(p.mode==='new'&&r&&r.retValues&&typeof r.retValues[0]==='number'){S.cellId=r.retValues[0];S.sel=null;S.form=null;}
    S.panel=null;return load();
  });
}
var busy3=false;
function nav3(){
 const c=cellById(S.cellId);
 if(!c)return '';
 let phase=c.Phase||'À qualifier';
 let missing=S.eleves.filter(e=>e.En_veille===true&&!e.Reexamen_prevu);
 let loose=S.suivis.filter(s=>s.Est_dernier===true&&s.Statut!=='Levée de veille'&&String(s.Action||'').trim()&&!S.actions.some(a=>a.Suivi===s.id));
 let pending=S.actions.filter(a=>!['Réalisée','Abandonnée'].includes(a.Statut));
 let change=(key,label)=>'<button type="button" class="btn2" data-phase="'+key+'">'+label+'</button>';
 return '<section class="ctl"><div class="row"><strong>'+esc(phase)+'</strong>'+ (['Clôturée','Historique'].includes(phase)?change('En cours','Rouvrir la séance'):change('En préparation','Préparer')+change('En cours','Démarrer')+change('Clôturée','Clôturer'))+'</div><div role="status" id="notice3"></div><details><summary>Suivi global · '+missing.length+' réexamens à la prochaine cellule · '+loose.length+' décisions à vérifier · '+pending.length+' actions ouvertes</summary><h3>Réexamens sans date</h3>'+missing.map(e=>'<p>'+esc(ident(e))+' · '+esc(e.Classe_norm)+'</p>').join('')+'<h3>Dernières décisions sans action enregistrée</h3><p>Vérifier la décision avec son responsable avant de créer une tâche.</p>'+loose.map(s=>'<p>'+esc(ident(eleveById(s.Eleve)||{}))+' · '+esc(s.Action)+' <button class="btn2" data-review="'+s.id+'">Examiner la décision</button></p>').join('')+'<h3>Actions ouvertes</h3>'+pending.map(a=>'<p>'+esc(a.Description)+' · '+esc(persName(a.Responsable)||'À attribuer')+' · '+(dfr(a.Echeance)||'À dater')+' · '+esc(a.Statut)+' <button class="btn2" data-complete="'+a.id+'">Marquer réalisée</button></p>').join('')+'</details></section>'
}
async function locked3(fn){
 if(busy3)return;
 busy3=true;
 document.getElementById('app').inert=true;
 try{await fn()}catch(e){let n=document.getElementById('notice3')||document.getElementById('app');n.textContent='Opération interrompue. '+e.message+' Vérifier les lignes enregistrées avant de reprendre.'}
 finally{busy3=false;document.getElementById('app').inert=false}
}
function check3(ok,msg){if(!ok)throw Error(msg)}
async function rows3(name){return toRows(await grist.docApi.fetchTable(name))}
function run3(ops){return grist.docApi.applyUserActions(ops)}
document.addEventListener('click',ev=>{
 const t=ev.target.dataset;
 if(t.review){
 const s=S.suivis.find(s=>s.id===+t.review);
 if(!confirm('Ouvrir cette décision ? La saisie en cours non enregistrée sera perdue.'))return;
 S.cellId=s.Cellule;pick(s.Eleve);S.step=2;render();return
 }
 if(t.complete&&confirm('Confirmer la réalisation effective de cette action ?'))return locked3(async()=>{
 const task=(await rows3('Actions')).find(a=>a.id===+t.complete);
 check3(task&&task.Statut===S.actions.find(a=>a.id===task.id).Statut,'Action modifiée entre-temps.');
 await run3([['UpdateRecord','Actions',task.id,{Statut:'Réalisée'}]]);await load()});
 if(t.phase)locked3(async()=>{
 let c=(await rows3('Cellules')).find(c=>c.id===S.cellId);
 check3(c&&c.Phase===cellById(S.cellId).Phase,'Séance modifiée entre-temps.');
 if(t.phase!=='En préparation'){
 check3(c.Date&&dstr(c.Date)<=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})&&lst(c.Presents).length,'Vérifier la date et les présences.');
 }
 let items=(await rows3('Suivis')).filter(s=>s.Cellule===c.id);
 if(t.phase==='Clôturée'){
 check3(items.length,'Aucun suivi à clôturer.');
 check3(new Set(items.map(s=>s.Eleve)).size===items.length,'Doublon de suivi à vérifier.');
 const left=items.filter(s=>!completeDecision(s,c)).length;
 check3(!left,left+' fiche(s) à compléter. Vérifiez le statut et les dates renseignées à l’étape 2. Une date vide est acceptée.');
 }
 if(t.phase==='Clôturée'){
 const pending=candidates().filter(x=>!items.some(s=>s.Eleve===x.e.id&&completeDecision(s))).length;
 if(pending&&!confirm(pending+' dossier(s) sans décision dans la liste. Clôturer tout de même ? Ces dossiers ne figureront pas dans les décisions de cette séance.'))return;
 }
 if(t.phase==='En préparation')check3(!items.some(s=>s.Statut),'Des suivis sont déjà renseignés.');
 if(!confirm('Passer la CVE '+c.Numero+' à « '+t.phase+' » ? Les saisies non enregistrées seront perdues.'))return;
 await run3([['UpdateRecord','Cellules',c.id,{Phase:t.phase}]]);S.sel=null;S.form=null;S.panel=null;await load()
 })
});
function saveSuivi(next){
 const f=S.form,sel=S.sel,cid=S.cellId;
 if(!f||!sel)return;
 return locked3(async()=>{
 const c=(await rows3('Cellules')).find(c=>c.id===cid);
 check3(c&&c.Phase==='En cours'&&c.Date&&lst(c.Presents).length,'Démarrer la séance datée avec ses participants.');
 check3(!f.Reexamen||dsec(f.Reexamen)>=c.Date,'Corrigez la date de réexamen ou laissez-la vide pour la prochaine cellule.');
 let tasks=f.newActs.slice();
 if(f.draft.d.trim())tasks.push({...f.draft});
 if(f.tracking==='yes')tasks.push({d:f.Action,r:f.Responsable,e:f.due});
 const current=(await rows3('Suivis')).filter(s=>s.Cellule===cid&&s.Eleve===sel);
 check3(current.length<=1&&((current[0]||{}).id||0)===(f._id||0),'Suivi déjà créé ou modifié. Recharger la séance.');
 let existing=await rows3('Actions');
 check3(f.Statut||!tasks.length,'Choisissez un statut pour créer une tâche ou retirez la tâche pour garder la fiche en brouillon.');
 const keys=new Set();
 for(const a of tasks){
 check3(a.d.trim()&&a.r&&a.e&&dsec(a.e)>=c.Date,'Chaque tâche nécessite une description, un responsable et une échéance valide.');
 const key=[a.d.trim().toLowerCase(),a.r,a.e].join('|');check3(!keys.has(key),'Même tâche demandée deux fois.');keys.add(key)
 }
 const o={Cellule:cid,Eleve:sel,Responsable:f.Responsable||0,Reexamen:dsec(f.Reexamen)};
 for(let k of ['Realisee','Bilan','Observations','Objectif','Action','Critere_levee','Contact_famille','Accompagnement','Signalement_absenteisme','Statut'])o[k]=f[k]||'';
 MOT.forEach(m=>o[m[0]]=!!f[m[0]]);
 if(current.length){const before=f.original3;check3(before&&Object.keys(o).every(k=>(before[k]||'')===(current[0][k]||'')),'Suivi modifié par un autre utilisateur. Recharger avant de saisir.')}
 if(!f._id){
 let result=await run3([['AddRecord','Suivis',null,{Cellule:cid,Eleve:sel}]]);
 f._id=result.retValues[0];check3(f._id,'Identifiant absent.');
 f.original3=(await rows3('Suivis')).find(s=>s.id===f._id);
 }
 const ops=[['UpdateRecord','Suivis',f._id,o]];
 for(const a of tasks)if(!existing.some(b=>b.Suivi===f._id&&String(b.Description).trim().toLowerCase()===a.d.trim().toLowerCase()&&b.Responsable===a.r&&b.Echeance===dsec(a.e)))ops.push(['AddRecord','Actions',null,{Suivi:f._id,Description:a.d.trim(),Responsable:a.r,Echeance:dsec(a.e),Statut:'À faire'}]);
 if(f.Statut)for(const r of await rows3('Signalements'))if(r.Eleve===sel&&r.Cellule_integree===cid&&r.Statut==="À l'ordre du jour")ops.push(['UpdateRecord','Signalements',r.id,{Statut:'Traité'}]);
 await run3(ops);await load();S.err='';S.form=initForm(sel);
 if(next){const n=candidates().find(x=>!x.done&&x.e.id!==sel);if(n)pick(n.e.id)}
 S.msg=!f.Statut?'Brouillon enregistré. Choisissez un statut à l’étape 2 avant la clôture.':'Suivi enregistré. '+ops.filter(x=>x[1]==='Actions').length+' nouvelle(s) action(s).';render()
 })
}
document.addEventListener('input',function(ev){
  var t=ev.target,k=t.getAttribute&&t.getAttribute('data-f');var nn=t.getAttribute&&t.getAttribute('data-n');if(nn&&S.form){S.form.draft[nn]=(nn==='r')?(+t.value):t.value;return;}
  if(k&&S.form){S.form[k]=(k==='Responsable')?(+t.value):t.value;return;}
  if(t.getAttribute&&t.getAttribute('data-q')!==null){S.q=t.value;renderSearch();return;}
  var p=t.getAttribute&&t.getAttribute('data-p');if(p&&S.panel){S.panel[p]=t.value;}
});
document.addEventListener('change',function(ev){
  var t=ev.target;
  if(t.id==='cellsel'){S.cellId=+t.value;S.sel=null;S.form=null;S.msg='';S.err='';render();}
});
document.addEventListener('click',function(ev){
  var t=ev.target.closest?ev.target.closest('[data-act]'):null;if(!t)return;
  var a=t.getAttribute('data-act'),k=t.getAttribute('data-k'),v=t.getAttribute('data-v');
  if(a==='pick'){pick(+t.getAttribute('data-id'));}
  else if(a==='add'){var id=+t.getAttribute('data-id');S.extra[id]=true;S.q='';pick(id);}
  else if(a==='set'){S.form[k]=(S.form[k]===v&&k==='Realisee')?'':v;S.err='';render();}
  else if(a==='tog'){S.form[k]=!S.form[k];render();}
  else if(a==='step'){S.step=+v;S.err='';render();}
  else if(a==='addact'){var dr=S.form.draft;if(!dr.d.trim()){S.err="Décrivez l’action avant de l’ajouter.";render();return;}S.form.newActs.push({d:dr.d.trim(),r:dr.r,e:dr.e});S.form.draft={d:'',r:0,e:''};S.err='';render();}
  else if(a==='delact'){S.form.newActs.splice(+v,1);render();}
  else if(a==='save'){saveSuivi(v==='next');}
  else if(a==='pedit'){openPanel('edit');}
  else if(a==='pnew'){openPanel('new');}
  else if(a==='pcancel'){S.panel=null;render();}
  else if(a==='psave'){saveCell();}
  else if(a==='ptog'){var arr=S.panel[k],val=(k==='niv')?v:+v,i=arr.indexOf(val);if(i>=0)arr.splice(i,1);else arr.push(val);render();}
});
grist.onRecords(function(){if(!busy3)load();});
load();

;(()=>{
const $=id=>document.getElementById(id),desk=$('desk'),nav=$('vig').querySelector('nav'),pages=['Piloter','Préparer','Conduire','Agir','Suivre','Évaluer'],h=esc,empty='<small>Aucun élément.</small>',btn=(label,k,v='',cl='')=>'<button class="'+cl+'" data-vig="'+k+'" data-val="'+h(v)+'">'+h(label)+'</button>',date=t=>t?new Date(t*1000).toLocaleDateString('fr-FR',{timeZone:'UTC'}):'Sans date',day=()=>Date.parse(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'}))/1000;
let tab=0,signals=[],params={},person=0,owner='',filter='',minutes=5,mask=false,seq=0;
const by=(a,id)=>a.find(x=>x.id===id)||{},name=id=>mask?'Dossier '+id:ident(by(S.eleves,id))||'Dossier '+id,who=id=>by(S.pers,id).Nom||'Non attribué',actStates=['À faire','En cours','En attente','Partiellement','Réalisée','Abandonnée'],open=a=>!['Réalisée','Abandonnée','Partiellement'].includes(a.Statut),late=a=>open(a)&&a.Echeance&&a.Echeance<day(),cell=s=>by(S.cells,s.Cellule),options=(arr,v)=>arr.map(([k,l])=>'<option value="'+h(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+h(l)+'</option>').join(''),select=(label,key,arr,v)=>'<label>'+h(label)+' <select data-choose="'+key+'">'+options(arr,v)+'</select></label>',card=(title,text)=>'<article><b>'+h(title)+'</b><small>'+h(text)+'</small></article>';
function bars(title,items){let m=new Map;for(let x of items)m.set(x||'Non précisé',(m.get(x||'Non précisé')||0)+1);let max=Math.max(1,...m.values());return '<section><b>'+h(title)+'</b>'+([...m].sort(([a],[b])=>String(a).localeCompare(String(b),'fr')).map(([x,n])=>'<div class="line"><span>'+h(x)+'</span><i style="width:'+100*n/max+'%"></i><b>'+n+'</b></div>').join('')||empty)+'</section>'}
const demo43=false, manual43=new Set();
let expanded43=null, step43=-1, saving43=false;
const trim43=x=>String(x||'').trim(),key43=x=>trim43(x).toUpperCase().replace(/\s+/g,'');
function inspect43(E,P,C,year){
 const y=Number(String(year).slice(0,4)),valid=Number.isInteger(y)&&y>=2000&&y<2200&&year===y+'-'+(y+1);
 const named=P.filter(p=>trim43(p.Nom)&&trim43(p.Fonction)&&p.Actif!==false&&key43(p.Nom)!==key43(p.Fonction)&&!key43(p.Nom).includes('ÀPRÉCISER'));
 const classes=new Map();let incomplete=0;
 for(const e of E){
  const k=key43(e.Classe);
  if(!k||!trim43(e.Nom2)||!trim43(e.Prenom2))incomplete++;
  if(!k)continue;
  if(!classes.has(k))classes.set(k,new Set());
  classes.get(k).add(key43(e.Prof_principal));
 }
 const conflicts=[...classes].filter(([k,set])=>set.size!==1||set.has('')).map(([k])=>k);
 const planned=valid&&C.some(c=>c.Numero>0&&c.Date>=Date.UTC(y,8,1)/1000&&c.Date<Date.UTC(y+1,8,1)/1000);
 return {valid,named:named.length,classes:classes.size,incomplete,conflicts,planned}
}
function start43(){
 const root=$('start43');root.hidden=tab!==0;
 if(tab!==0)return;
 const year=trim43(params.Annee_scolaire),r=inspect43(S.eleves,S.pers,S.cells,year);
 const change=(id,t)=>'<button type="button" data-start="'+id+'">'+t+'</button>';
 const manual=(i,label)=>'<label><input type="checkbox" data-verify="'+i+'" '+(manual43.has(i)?'checked':'')+'> '+label+'</label>';
 const steps=[
 ['Nommer le document',manual43.has(0),'Dans Grist, cliquez sur le titre du document et indiquez le nom du collège et l’année. Exemple : VIGIE · Collège des Horizons · 2026-2027.',manual(0,'J’ai renommé le document.')],
 ['Vérifier le partage',manual43.has(1),'Sur une copie fictive, lisez le mode d’emploi 5.0.1. Testez les habilitations avant de partager. Vérifiez qui peut consulter et modifier le document. Vérifiez aussi que le lien public est désactivé.',manual(1,'J’ai testé chaque profil avec des comptes distincts.')],
 ['Régler l’année scolaire',r.valid,'Le bilan va du 1er septembre au 31 août. Vérifiez l’année proposée. Si des séances existent déjà, passez par Paramètres et référentiels.',S.cells.length?'Année enregistrée · '+h(year):'<label>Année de rentrée <input id="year43" type="number" min="2000" max="2199" value="'+(r.valid?year.slice(0,4):new Date().getFullYear())+'"></label> '+change('year','Enregistrer l’année')],
 ['Renseigner les personnels',r.named>0,'Dans la colonne de gauche, ouvrez Personnels. Remplacez les intitulés génériques dans Nom, conservez la fonction et vérifiez la case Actif. Revenez dans Accueil.',r.named+' personne(s) active(s) avec un nom distinct de la fonction.'],
 ['Importer les élèves',S.eleves.length>0&&!r.incomplete,'Ouvrez Base élèves. Cliquez sur Ajouter puis Importer depuis un fichier. Choisissez la table existante Eleves. Vérifiez les correspondances Nom2, Prenom2, Classe et Prof_principal avant de valider.',(!manual43.has(1)?'<b>Vérifiez d’abord les accès à l’étape 2.</b>':'<a target="_blank" rel="noopener" href="https://github.com/julientexier86/cellule-de-veille-grist/raw/v5.0.1/modele/gabarit-import-eleves.xlsx">Télécharger le gabarit Excel</a>')+'<p>'+S.eleves.length+' élève(s) · '+r.incomplete+' ligne(s) sans nom, prénom ou classe.</p>'],
 ['Vérifier les PP',!!r.classes&&!r.conflicts.length&&!r.incomplete,'Dans Base élèves, renseignez Prof_principal de façon identique pour tous les élèves de chaque classe. Le contrôle repère les cases vides et les noms différents.',r.classes+' classe(s)'+(r.conflicts.length?' · À vérifier : '+(mask?'noms masqués':h(r.conflicts.join(', '))):'')],
 ['Programmer la première CVE',r.planned,'Dans Conduire, cliquez sur Nouvelle cellule. Choisissez la date, les niveaux et les participants, puis Enregistrer la cellule. Revenez dans Piloter pour vérifier.',change('2','Ouvrir Conduire')]
 ];
 const total=steps.filter(x=>x[1]).length;
 if(expanded43===null)expanded43=demo43||!S.cells.length;
 const title=demo43?'Découvrir VIGIE en trois exercices':'Première installation';
 let ui='<div class="top43"><div><b>'+title+'</b>'+(demo43?'<small>6 élèves fictifs · 2 classes · 3 séances</small>':'<small>'+total+(total===1?' étape':' étapes')+' sur 7 · année '+h(year||'à renseigner')+'</small><progress max="7" value="'+total+'" aria-label="Progression"></progress>')+'</div>'+change('toggle',expanded43?'Réduire':'Ouvrir')+'</div>';
 if(expanded43&&demo43){
  ui+='<div class="ex43">'+[
   ['01 · Comparer','Dans Synthèse par classe, choisissez le courriel de la CVE 2 puis la 6A. Pour Ambre, cherchez le point du vendredi. La CVE 3 ouverte reste exclue. Ne transmettez rien.'],
   ['02 · Compléter','Dans Conduire, ouvrez la CVE 3 puis Iris. Choisissez un statut et saisissez une mesure. La date de réexamen est facultative. Enregistrez et observez le compteur. '+change('2','Ouvrir Conduire')],
   ['03 · Décider','Examinez les dossiers restants, puis clôturez la CVE 3. Revenez dans Synthèse par classe et choisissez cette séance. Pour Ambre, le point devient mensuel. '+change('5','Voir le bilan')]
  ].map(([t,d])=>'<div><b>'+t+'</b><p>'+d+'</p></div>').join('')+'</div><small>Les dates sont fictives et fixes. Pour recommencer, importez à nouveau le fichier Découverte. Pour travailler avec vos élèves, utilisez Installation.</small>';
 }else if(expanded43){
  const pos=step43<0?Math.max(0,steps.findIndex(x=>!x[1])):step43,st=steps[pos];
  ui+='<div class="layout43"><div class="list43">'+steps.map(([t,ok],i)=>'<button data-start="s'+i+'" aria-current="'+(i===pos)+'">'+(ok?'✓ ':i+1+' · ')+t+'</button>').join('')+'</div><div class="info43"><small>ÉTAPE '+(pos+1)+' / 7 · '+(pos<2?'VÉRIFICATION MANUELLE':'CONTRÔLE DES DONNÉES')+'</small><h2>'+st[0]+'</h2><p>'+st[2]+'</p><div>'+st[3]+'</div><div class="tools43">'+change('reload','Revérifier')+change(pos===6?'toggle':'s'+(pos+1),pos===6?'Revenir au tableau de bord':'Étape suivante →')+'</div></div></div><small>Les deux confirmations manuelles durent le temps de cette ouverture. Les autres contrôles lisent les tables du document.</small>';
 }
 root.innerHTML=ui;
 root.onchange=e=>{if(e.target.dataset.verify!==undefined){const i=+e.target.dataset.verify;if(e.target.checked)manual43.add(i);else manual43.delete(i);step43=i;start43()}};
 root.onclick=async e=>{
  const k=e.target.dataset.start;if(!k||saving43)return;
  if(k==='toggle')expanded43=!expanded43;
  if(/^s\d$/.test(k))step43=Number(k.slice(1));
  if(k==='2'||k==='5'||k==='reload'){nav.querySelector(k==='reload'?'[data-vig="reload"]':'[data-vig="go"][data-val="'+k+'"]').click();return}
  if(k==='year'&&!demo43){
   const y=Number($('year43').value);
   if(!Number.isInteger(y)||y<2000||y>2199)return alert('Saisissez les quatre chiffres de l’année de rentrée.');
   saving43=true;
   try{
    const [p,c]=await Promise.all(['Parametres','Cellules'].map(async n=>toRows(await grist.docApi.fetchTable(n))));
    if(c.length||p.length!==1||p[0].id!==params.id||p[0].Annee_scolaire!==params.Annee_scolaire)return alert('Le document a changé. Cliquez sur Revérifier.');
    await grist.docApi.applyUserActions([['UpdateRecord','Parametres',params.id,{Annee_scolaire:y+'-'+(y+1)}]]);
    step43=3;await refresh();return
   }catch(err){alert('Enregistrement impossible. Vérifiez vos droits de modification puis cliquez sur Revérifier.');return}finally{saving43=false}
  }
  start43()
 }
}

let days44=30;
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
function panel44(C,U,A){
 const now=day(),d=analyse44(C,U,A,params,now,days44);
 const summary=(label,n,body)=>'<details><summary>'+h(label)+' <b>'+n+'</b></summary>'+body+'</details>';
 const list=(label,items,reason)=>summary(label,items.length,items.map(x=>'<div class="line44">'+btn(name(x.s.Eleve),'profile',x.s.Eleve)+'<span>'+h(reason(x))+' · CVE '+h(x.s.c.Numero)+' · '+date(x.s.c.Date)+'</span></div>').join('')||'<p>Aucun dossier dans cette catégorie.</p>');
 const people=d.owners.map(o=>'<div class="line44">'+btn(o.id?(by(S.pers,o.id).Nom||'Responsable inactif '+o.id):'Sans responsable','owner44',o.id)+'<span>'+o.total+' en cours · '+o.late+' en retard'+(o.worst?' · jusqu’à '+o.worst+' j':'')+(o.noDate?' · '+o.noDate+' sans date':'')+'</span></div>').join('');
 return '<section class="pilot44"><div class="head44"><h2>À revoir en équipe</h2>'+select('Sans passage depuis','days44',[15,30,45,60,90].map(n=>[n,n+' jours']),days44)+'</div><small>Au '+date(now)+' · Dernières décisions clôturées ou historiques, toutes années confondues. Un dossier peut figurer dans plusieurs listes.</small><div class="grid44"><div>'+
 list('Réexamen à échéance ou à la prochaine cellule',d.due,x=>x.s.Reexamen?'Prévu le '+date(x.s.Reexamen):'Prochaine cellule')+
 list('Sans passage depuis '+days44+' jours ou plus',d.stale,x=>x.days+' jours')+
 list('Trois passages ou plus sans amélioration consignée',d.repeat,x=>x.run+' passages consécutifs')+
 list('Mesure sans tâche associée',d.noTask,()=> 'Vérifier si une tâche est utile')+
 '</div><div><h3>Relances par responsable</h3><small>'+d.total+' actions ouvertes · '+d.lateCount+' en retard · '+d.missing+' sans responsable · '+d.noDate+' sans date</small>'+(people||'<p>Aucune action ouverte.</p>')+'<small>Ouvrez un responsable pour voir ses actions dans Agir. Les actions sont suivies dès leur création.</small></div></div></section>'
}
function outcomes44(C,U,A){
 const now=day(),d=analyse44(C,U,A,params,now,days44);
 if(!d.valid)return '<p>Vérifiez l’année scolaire dans Paramètres et référentiels.</p>';
 const months=d.months.filter(m=>m.date<=now),max=Math.max(1,...months.map(m=>Math.max(m.in,m.out)));
 const bar=n=>'<td><span class="meter44" style="--pct:'+100*n/max+'%">'+n+'</span></td>';
 const table='<table><thead><tr><th>Mois</th><th>Entrées</th><th>Retours¹</th><th>Levées</th></tr></thead><tbody>'+months.map(m=>'<tr><th>'+new Date(m.date*1000).toLocaleDateString('fr-FR',{month:'short',year:'2-digit',timeZone:'UTC'})+'</th>'+bar(m.in)+bar(m.back)+bar(m.out)+'</tr>').join('')+'</tbody></table><small>¹ Retours inclus dans les entrées. Chaque nouvel épisode compte une fois, même si un élève revient plusieurs fois.</small>';
 const stat=(l,v)=>'<div><b>'+h(v)+'</b><small>'+h(l)+'</small></div>';
 const mean=d.durations.length?Math.round(d.durations.reduce((a,b)=>a+b,0)/d.durations.length)+' j':'—';
 const cases=d.progress.slice().reverse().map(({s,prior})=>'<div class="line44">'+btn(name(s.Eleve),'profile',s.Eleve)+'<span>'+h(s.Statut)+' · CVE '+h(s.c.Numero)+' · '+date(s.c.Date)+'</span></div><p>'+(mask?'Détail masqué':prior?'Mesure précédente · '+h(prior.Action||'Non renseignée')+'<br>Réalisation constatée · '+h(s.Realisee||'Non évaluée'):'Aucune mesure antérieure connue pour cet épisode.')+'</p>').join('');
 const details='<details><summary>Passages avec amélioration ou levée <b>'+d.progress.length+'</b></summary><small>Un élève peut apparaître plusieurs fois. Comparez la mesure précédente et son évaluation avant de consulter le parcours.</small>'+cases+'</details>';
 return '<section class="pilot44"><h2>Évolution des suivis · '+h(d.year)+'</h2><small>Séances clôturées ou historiques au '+date(now)+' · '+d.seen+' élèves distincts. Les groupes peuvent se recouper.</small><div class="stats44">'+stat('Élèves avec amélioration',d.improved)+stat('Élèves avec levée',d.lifted)+stat('Élèves revenus en veille',d.back)+stat('Durée moyenne · '+d.durations.length+' épisodes terminés',mean)+'</div><div class="grid44"><div>'+table+'</div><div><h3>Décisions précédentes évaluées</h3>'+(d.evaluated?'<p><b>'+d.done+' sur '+d.evaluated+'</b> réalisées intégralement · '+d.partial+' partiellement · '+(d.evaluated-d.done-d.partial)+' non réalisées.</p>':'<p>Aucune décision évaluée sur la période.</p>')+'<h3>Actions liées à ces séances</h3><p>'+d.finished+' réalisées sur '+d.tasks+' enregistrées.</p><small>La durée va du premier passage connu à la levée, même si le suivi a commencé avant septembre. '+d.unknown+' levée(s) sans début connu exclue(s). Une amélioration observée ne permet pas à elle seule d’attribuer un effet à une mesure.</small></div></div>'+details+'</section>'
}

function draw(){
nav.innerHTML=pages.map((p,i)=>'<button data-vig="go" data-val="'+i+'" aria-current="'+(tab===i)+'">0'+(i+1)+'　'+p+'</button>').join('')+btn('↻ Actualiser','reload')+btn('Affichage XXL','room');
$('app').hidden=tab!==2;desk.hidden=false;
let E=S.eleves,A=S.actions,U=S.suivis,C=S.cells,F=signals.filter(x=>!['Traité','Classé'].includes(x.Statut)),closed=C.filter(c=>['Clôturée','Historique'].includes(c.Phase)&&c.Date),last=Math.max(0,...closed.map(c=>c.Date)),due=e=>e.En_veille&&e.Reexamen_prevu&&e.Reexamen_prevu<day(),sig=e=>F.some(s=>s.Eleve===e.id),prio=e=>due(e)?0:e.Reexamen_proche?1:sig(e)?2:e.Dernier_statut==='Amélioration'?4:3,queue=E.filter(e=>e.A_examiner||sig(e)||due(e)||e.Reexamen_proche).sort((a,b)=>prio(a)-prio(b)||(a.Reexamen_prevu||Infinity)-(b.Reexamen_prevu||Infinity)),labels=['Réexamen en retard','Réexamen proche','Signalement ouvert','À examiner','Amélioration à confirmer'];
let html='<div class="tools">'+btn(mask?'Afficher les élèves':'Masquer les élèves','mask')+btn('Imprimer','print')+'</div>',title=(x,y)=>'<h1>'+h(x)+'</h1><small>'+h(y)+'</small>',list=arr=>arr.map(e=>btn(name(e.id)+' · '+(e.Classe_norm||e.Classe||'—')+' · '+(e.Dernier_statut||'Premier passage'),'profile',e.id,'rowbtn')).join('')||empty;
if(tab===0){
let incomplete=U.filter(s=>!s.Eleve||!s.Statut).length,undated=C.filter(c=>!c.Date).length;
if(incomplete||undated)html+=card('Contrôle de la reprise',undated+' séance(s) sans date · '+incomplete+' suivi(s) incomplet(s). Hors bilan. Les indicateurs reposent sur les séances historiques ou clôturées.');
let sets=[['En veille',E.filter(e=>e.En_veille)],['À examiner',queue],['Veilles longues',E.filter(e=>e.Alerte_delai)],['Actions en retard',A.filter(late)],['En amélioration',E.filter(e=>e.Dernier_statut==='Amélioration')],['Signalements ouverts',F],['Signalements après la dernière séance',F.filter(s=>s.Date_signalement>last)],['Décisions à évaluer',U.filter(s=>s.Est_dernier&&s.Action&&by(E,s.Eleve).En_veille)]];
html+=title('Vue d’ensemble',last?'Dernière séance historique ou clôturée le '+date(last):'Aucune séance clôturée')+'<div class="tiles">'+sets.map(([l,a],i)=>'<button class="tile '+([2,3].includes(i)?'hot':'')+'" data-vig="metric" data-val="'+i+'">'+l+'<b>'+a.length+'</b></button>').join('')+'</div>';
if(filter!==''){let [l,a]=sets[+filter];html+='<h2>'+l+'</h2>'+(filter==='5'||filter==='6'?a.map(s=>card(date(s.Date_signalement),s.Eleve?name(s.Eleve):'Élève à rattacher')).join('')||empty:list(filter==='7'?a.map(s=>by(E,s.Eleve)).filter(e=>e.id):a))}
html+=panel44(C,U,A);let active=E.filter(e=>e.En_veille);html+='<div class="tiles">'+bars('Veilles par classe',active.map(e=>e.Classe_norm||e.Classe))+bars('Par niveau',active.map(e=>(e.Classe_norm||e.Classe||'').slice(0,1)))+bars('Motifs du dernier suivi actif',U.filter(s=>s.Est_dernier&&by(E,s.Eleve).En_veille).flatMap(s=>MOT.filter(([k])=>s[k]).map(x=>x[1])))+'</div>'+bars('Passages par mois · séances clôturées ou historiques',U.filter(s=>s.Eleve&&s.Statut&&closed.includes(cell(s))).map(s=>new Date(cell(s).Date*1000).toISOString().slice(0,7)))}
if(tab===1){html+=title('Ordre du jour',queue.length+' dossiers · '+queue.length*minutes+' min estimées · un seul passage par élève')+select('Minutes par dossier','minutes',[3,5,8,10,15].map(x=>[x,x]),minutes)+queue.map(e=>'<article><span class="tag">'+labels[prio(e)]+'</span><h2>'+h(name(e.id))+' · '+h(e.Classe_norm||e.Classe)+'</h2><small>'+h(e.Raison_ordre_du_jour||'')+' · '+date(e.Reexamen_prevu)+'</small>'+btn('Examiner','meet',e.id)+' '+btn('Parcours','profile',e.id)+'</article>').join('')+'<h2>Signalements ouverts</h2>'+(F.map(s=>card((s.Eleve?name(s.Eleve):'À rattacher')+' · '+date(s.Date_signalement),mask?s.Statut:s.Description)).join('')||empty)}
if(tab===2){queue=candidates();let n=queue.filter(x=>x.done).length;html='<b>'+(['Clôturée','Historique'].includes((cellById(S.cellId)||{}).Phase)?'Séance clôturée':'Ordre du jour actuel')+' · '+n+' / '+queue.length+' traités</b> <progress max="'+(queue.length||1)+'" value="'+n+'"></progress> · Compte rendu dans la page 5';}
if(tab===3){let acts=A.filter(a=>(!owner||String(a.Responsable||0)===owner)&&(filter!=='late'||late(a))).sort((a,b)=>(a.Echeance||Infinity)-(b.Echeance||Infinity));html+=title('Registre des actions',acts.length+' actions · les changements de statut sont enregistrés dans Grist')+select('Responsable','owner',[['','Tous'],[0,'Non attribué'],...S.pers.map(p=>[p.id,p.Nom]),...Array.from(new Set(A.map(a=>a.Responsable).filter(id=>id&&!by(S.pers,id).id))).map(id=>[id,'Responsable inactif '+id])],owner)+btn(filter==='late'?'Toutes les dates':'Retards seulement','late')+'<div class="tiles">'+actStates.map((state,i)=>{let group=acts.filter(a=>(a.Statut||'À faire')===state);return '<section><b>'+state+' · '+group.length+'</b>'+group.map(a=>'<article>'+btn(name(a.Eleve||by(U,a.Suivi).Eleve),'profile',a.Eleve||by(U,a.Suivi).Eleve)+'<p>'+h(mask?'Action '+a.id:a.Description)+'</p><small>'+h(who(a.Responsable))+'</small><b class="'+(late(a)?'late':'')+'">'+(late(a)?'En retard · ':'')+date(a.Echeance)+'</b>'+select('Statut','action'+a.id,actStates.map(x=>[x,x]),state)+'</article>').join('')+'</section>'}).join('')+'</div>'}
if(tab===4){let e=by(E,person),events=[];html+=title('Parcours individuel','Du premier signalement au dernier réexamen')+select('Dossier','person',[[0,'Sélectionner'],...E.map(x=>[x.id,name(x.id)+' · '+(x.Classe_norm||x.Classe)]).sort((a,b)=>a[1].localeCompare(b[1],'fr'))],person);
if(e.id){html+=card(name(person),(e.Dernier_statut||'Aucun suivi')+' · Réexamen · '+date(e.Reexamen_prevu))+btn('Ouvrir en séance','meet',person);
for(let s of signals.filter(x=>x.Eleve===person))events.push([s.Date_signalement,'Signalement · '+s.Statut,s.Description]);
for(let s of U.filter(x=>x.Eleve===person))events.push([cell(s).Date,'CVE '+cell(s).Numero+' · '+s.Statut,[s.Observations,s.Bilan,s.Realisee,s.Objectif,s.Action,s.Responsable?who(s.Responsable):'',s.Reexamen?'Réexamen '+date(s.Reexamen):''].filter(Boolean).join(' · ')]);
for(let a of A.filter(x=>x.Eleve===person))events.push([a.Echeance,'Échéance · '+a.Statut,a.Description+' · '+who(a.Responsable)]);
html+='<div class="trail">'+(events.sort((a,b)=>a[0]-b[0]).map(([t,l,x])=>card(date(t)+' · '+l,mask?'':x)).join('')||empty)+'</div>'}}
if(tab===5){let y=Number(String(params.Annee_scolaire||'').slice(0,4)),annual=closed.filter(c=>c.Date<=day()&&String(params.Annee_scolaire).trim()===y+'-'+(y+1)&&c.Date>=Date.UTC(y,8,1)/1000&&c.Date<Date.UTC(y+1,8,1)/1000),u=U.filter(s=>s.Eleve&&s.Statut&&annual.includes(cell(s))),a=A.filter(x=>u.some(s=>s.id===x.Suivi)),r=u.filter(s=>REAL.slice(0,3).includes(s.Realisee)),count=arr=>new Set(arr.map(s=>s.Eleve).filter(Boolean)).size,ratio=(n,d)=>d?Math.round(100*n/d)+' %':'—';
html=btn('Imprimer le bilan','print')+title('Bilan annuel · '+(params.Annee_scolaire||'à configurer'),'Du 1er septembre au 31 août · séances datées, historiques ou clôturées')+'<div class="tiles">'+[['Séances',annual.length],['Élèves distincts',count(u)],['Décisions réalisées sur '+r.length+' évaluées',ratio(r.filter(s=>s.Realisee==='Réalisée').length,r.length)],['Actions réalisées sur '+a.length,ratio(a.filter(x=>x.Statut==='Réalisée').length,a.length)]].map(([l,n])=>'<section class="tile">'+l+'<b>'+n+'</b></section>').join('')+'</div>'+outcomes44(C,U,A)+bars('Motifs par passage',u.flatMap(s=>MOT.filter(([k])=>s[k]).map(x=>x[1])))+bars('Évaluation des décisions précédentes',r.map(s=>s.Realisee))+'<small>Un élève peut avoir connu une amélioration puis une levée. Ces effectifs ne se cumulent pas. Les observations ne démontrent pas un lien causal.</small>'}
desk.innerHTML=html;start43()}
async function refresh(){let n=++seq;try{let [f,p]=await Promise.all(['Signalements','Parametres'].map(async k=>toRows(await grist.docApi.fetchTable(k))));if(n!==seq)return;signals=f;params=p[0]||{};draw()}catch(e){desk.textContent='Lecture impossible · '+e.message}}
async function handle(ev){let b=ev.target.closest('[data-vig]');if(!b)return;let k=b.dataset.vig,v=b.dataset.val;
if(mask&&((k==='go'&&v==='2')||k==='meet')){alert('La saisie est nominative. Réactiver les noms avant de continuer.');return}if(k==='go'){tab=+v;filter='';owner=''}
if(k==='room')document.body.classList.toggle('room');
if(k==='print')return window.print();
if(k==='mask')mask=!mask;
if(k==='reload'){if((S.form||S.panel)&&!confirm('Actualiser et abandonner les modifications non enregistrées ?'))return;S.sel=null;S.form=null;S.panel=null;return load()}
if(k==='metric'){filter=v;if(v==='3'){tab=3;filter='late';owner=''}}
if(k==='late')filter=filter==='late'?'':'late';
if(k==='owner44'){tab=3;owner=v;filter=''}
if(k==='profile'){person=+v;tab=4}
if(k==='meet'){if((S.form||S.panel)&&!confirm('Changer de dossier et abandonner la saisie non enregistrée ?'))return;S.panel=null;tab=2;pick(+v)}
draw();window.scrollTo(0,0)}
nav.onclick=desk.onclick=handle;
desk.onchange=async e=>{let k=e.target.dataset.choose,v=e.target.value;if(!k)return;
if(k==='days44'){days44=+v;draw();return}if(k==='owner')owner=v;if(k==='minutes')minutes=+v;if(k==='person')person=+v;
if(k.startsWith('action')&&actStates.includes(v)){let id=+k.slice(6);if(confirm('Passer cette action à « '+v+' » ?')){try{e.target.disabled=true;let a=by(toRows(await grist.docApi.fetchTable('Actions')),id);if(!a.id||a.Statut!==by(S.actions,id).Statut)throw Error('Action modifiée entre-temps. Actualiser.');await grist.docApi.applyUserActions([['UpdateRecord','Actions',id,{Statut:v}]]);S.actions=toRows(await grist.docApi.fetchTable('Actions'))}catch(err){alert(err.message)}}}draw()};
window.vigRefresh=refresh;
refresh()
})();
