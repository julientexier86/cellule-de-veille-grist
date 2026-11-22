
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
function prevSuivi(eid){var cur=cellById(S.cellId);if(!cur)return null;var h=hist(eid).filter(function(x){return x.c.Numero<cur.Numero;});return h.length?h[h.length-1]:null;}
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
function candidates(){
  var cid=S.cellId,out=[];
  S.eleves.forEach(function(e){
    if(!e.Nom2)return;
    var done=!!suiviOf(e.id,cid);
    if(e.A_examiner===true||done||S.extra[e.id])out.push({e:e,done:done,p:prio(e)});
  });
  out.sort(function(a,b){if(a.done!==b.done)return a.done?1:-1;if(a.p!==b.p)return a.p-b.p;return num(b.e.Jours_en_veille)-num(a.e.Jours_en_veille);});
  return out;
}
function initForm(eid){
  var s=suiviOf(eid,S.cellId),b=s||{},f={},pv=prevSuivi(eid);
  f._id=s?s.id:null;
  ['Realisee','Bilan','Observations','Objectif','Action','Critere_levee','Contact_famille','Accompagnement','Signalement_absenteisme'].forEach(function(k){f[k]=(typeof b[k]==='string')?b[k]:'';});
  MOT.forEach(function(m){f[m[0]]=b[m[0]]===true;});
  f.Responsable=num(b.Responsable);
  f.Reexamen=dstr(b.Reexamen);
  f.Statut=b.Statut||(pv&&pv.s.Statut)||'À suivre';f.newActs=[];f.draft={d:'',r:0,e:''};
  return f;
}
function pick(id){S.sel=id;S.step=1;S.msg='';S.err='';S.form=initForm(id);render();}
function load(){
  return Promise.all(['Cellules','Eleves','Suivis','Personnels','Actions'].map(function(n){return grist.docApi.fetchTable(n);})).then(function(a){
    S.cells=toRows(a[0]).filter(function(c){return c.Numero;}).sort(function(x,y){return x.Numero-y.Numero;});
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
     +fld('Statut','<div class="pills">'+STAT.map(function(r){return pill('set','Statut',r,r,f.Statut===r);}).join('')+'</div>',true)
     +fld('Objectif visé (mesurable)',inp('Objectif'),true)
     +fld('Action décidée',tarea('Action',2),true)
     +fld('Responsable','<select class="fld" data-f="Responsable"><option value="0">—</option>'+S.pers.map(function(p){return '<option value="'+p.id+'"'+(f.Responsable===p.id?' selected':'')+'>'+esc(p.Nom)+'</option>';}).join('')+'</select>')
     +fld('Réexamen le'+(needDate?' (obligatoire)':''),'<input class="fld'+(needDate&&!f.Reexamen?' req':'')+'" type="date" data-f="Reexamen" value="'+esc(f.Reexamen)+'">')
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
   
   +'<div class="bar">'+(S.err?'<div class="errb">'+esc(S.err)+'</div>':'')+(S.msg?'<div class="okb">'+esc(S.msg)+'</div>':'')+'<div class="row" style="flex-wrap:wrap">'+nav+'<span class="sp"></span><button type="button" class="btn" data-act="save" data-v="next">Enregistrer et passer au suivant</button><button type="button" class="btn2" data-act="save" data-v="stay">Enregistrer</button></div></div></div>';
}
function render(){
  var app=document.getElementById('app');if(!app)return;
  app.innerHTML=headerHtml()+panelHtml()+'<div class="cols"><div class="colL">'+listHtml()+'</div><div class="colR">'+formHtml()+'</div></div>';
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
  var o={Date:dsec(p.date),Niveaux:['L'].concat(p.niv),Presents:['L'].concat(p.pres),Excuses:['L'].concat(p.exc)},act;
  if(p.mode==='edit'){act=['UpdateRecord','Cellules',S.cellId,o];}
  else{o.Numero=(S.cells.length?S.cells[S.cells.length-1].Numero:0)+1;act=['AddRecord','Cellules',null,o];}
  grist.docApi.applyUserActions([act]).then(function(r){
    if(p.mode==='new'&&r&&r.retValues&&typeof r.retValues[0]==='number'){S.cellId=r.retValues[0];S.sel=null;S.form=null;}
    S.panel=null;return load();
  });
}
function saveSuivi(next){
  var f=S.form;if(!f||!S.sel)return;
  if(!f.Statut){S.err='Choisissez un statut (étape 2).';render();return;}
  if(f.Statut!=='Levée de veille'&&!f.Reexamen){S.err='La date de réexamen est obligatoire (étape 2), sauf pour une levée de veille.';S.step=2;render();return;}
  var o={Cellule:S.cellId,Eleve:S.sel,Realisee:f.Realisee||'',Bilan:f.Bilan,Observations:f.Observations,Objectif:f.Objectif,Action:f.Action,Responsable:f.Responsable||0,Reexamen:dsec(f.Reexamen),Critere_levee:f.Critere_levee,Contact_famille:f.Contact_famille,Accompagnement:f.Accompagnement,Signalement_absenteisme:f.Signalement_absenteisme||'',Statut:f.Statut};
  MOT.forEach(function(m){o[m[0]]=!!f[m[0]];});
  var acts=[f._id?['UpdateRecord','Suivis',f._id,o]:['AddRecord','Suivis',null,o]],sel=S.sel;
  grist.docApi.fetchTable('Signalements').then(function(t){
    toRows(t).forEach(function(r){if(r.Eleve===sel&&(r.Statut==='Nouveau'||r.Statut==="À l'ordre du jour"))acts.push(['UpdateRecord','Signalements',r.id,{Statut:'Traité'}]);});
    return grist.docApi.applyUserActions(acts);
  }).then(function(res){var sid=f._id||(res&&res.retValues&&res.retValues[0]);var na=f.newActs.slice();if(f.draft.d.trim())na.push({d:f.draft.d.trim(),r:f.draft.r,e:f.draft.e});if(!na.length||!sid)return null;return grist.docApi.applyUserActions(na.map(function(a){return ['AddRecord','Actions',null,{Suivi:sid,Description:a.d,Responsable:a.r||0,Echeance:dsec(a.e),Statut:'À faire'}];}));}).then(function(){return load();}).then(function(){
    var nm=ident(eleveById(sel)||{});
    if(next){var n=candidates().filter(function(x){return !x.done&&x.e.id!==sel;})[0];if(n){pick(n.e.id);S.msg='Suivi de '+nm+' enregistré.';render();return;}}
    S.form=initForm(sel);S.msg='Suivi de '+nm+' enregistré.';S.err='';render();
  }).catch(function(e){S.err='Enregistrement impossible : '+(e&&e.message?e.message:e);render();});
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
grist.onRecords(function(){load();});
load();
