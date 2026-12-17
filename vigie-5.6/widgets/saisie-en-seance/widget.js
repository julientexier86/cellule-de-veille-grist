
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

let validating55=false,stash=[],timer55,dirty55=false,inFlight55=null,epoch55=0;
const session55=()=>cellById(S.cellId);
const lookup55=(id,rows=stash)=>rows.find(r=>r.Cellule===S.cellId&&r.Eleve===id);
const pending55=id=>!!lookup55(id)?.Texte;
const token55=()=>Date.now()+'-'+Math.random().toString(36).slice(2);
const status55=t=>{const el=document.getElementById('draft55');if(el)el.textContent=t;
 const b=document.getElementById('discard55');
 if(b){b.hidden=!dirty55&&!pending55(S.sel);b.textContent=pending55(S.sel)?'Abandonner le brouillon':'Annuler la saisie locale'}};
const conflict55='Une autre modification est détectée. Copiez votre saisie puis rechargez pour comparer.';
function state55(id){
 const row=suiviOf(id,S.cellId);
 if(pending55(id))return 'Brouillon à reprendre';
 if(!row)return 'À examiner';
 if(completeDecision(row))return 'Traité';
 return row.Statut?'Décision à compléter':'Brouillon';
}
function meaningful55(f){
 return Object.entries(f).some(([k,v])=>!['original3','_id','base55','tracking','draft','newActs'].includes(k)&&(typeof v==='string'?v.trim():v))||
 f.newActs.length||f.draft.d.trim()||f.draft.r||f.draft.e||f.tracking==='yes'
}
function fields55(f){
 const {original3,_id,base55,...rest}=f;
 return rest
}
function restored55(f,id){
 const r=lookup55(id);
 f.base55=r?.Version||'';
 if(r?.Texte){
  const payload=JSON.parse(r.Texte);
  for(const k of [...Object.keys(f),'due','tracking'])if(!['original3','_id','base55'].includes(k)&&Object.hasOwn(payload,k))f[k]=payload[k];
 }
 return f;
}
function change55(){
 if(!S.form||session55()?.Phase!=='En cours')return;
 dirty55=true;epoch55++;clearTimeout(timer55);
 status55('Modifications en attente…');
 timer55=setTimeout(()=>persist55(),1100)
}
function guard55(){
 if(validating55||inFlight55){status55('Enregistrement en cours. Réessayez dans un instant.');return false}
 if(dirty55){persist55();status55('Enregistrement demandé. Vérifiez le résultat puis recommencez.');return false}
 return !busy3
}
window.addEventListener('beforeunload',e=>{if(dirty55||inFlight55){e.preventDefault();e.returnValue=''}});
async function write55(f,sel,cid,texte){
 const key={Eleve:sel,Cellule:cid},version=token55();
 const current=(await rows3('Brouillons')).filter(x=>x.Eleve===sel&&x.Cellule===cid);
 check3(current.length<2&&(current[0]?.Version||'')===f.base55,conflict55);
 const op=current.length?['AddOrUpdateRecord','Brouillons',{id:current[0].id,Version:f.base55},{Version:version,Texte:texte},{add:false,on_many:'none'}]:
 ['AddOrUpdateRecord','Brouillons',key,{Version:version,Texte:texte},{update:false,on_many:'none'}];
 await run3([op]);
 const all=await rows3('Brouillons'),stored=all.filter(x=>x.Eleve===sel&&x.Cellule===cid);
 check3(stored.length===1&&stored[0].Version===version,conflict55);
 stash=all;f.base55=version;
}
async function persist55(){
 clearTimeout(timer55);
 if(inFlight55){await inFlight55;if(dirty55)return persist55();return true}
 const f=S.form,cid=S.cellId,sel=S.sel,e=epoch55;
 if(!dirty55||!f)return true;
 if(!meaningful55(f)&&pending55(sel)){status55('Fiche vidée · utilisez « Abandonner le brouillon » pour confirmer.');return false}
 if(!meaningful55(f)&&!pending55(sel)){dirty55=false;status55('Fiche vide · aucun brouillon créé');return true}
 const payload=JSON.stringify(fields55(f));
 status55('Enregistrement…');
 inFlight55=(async()=>{
 try{
  check3((await rows3('Cellules')).find(c=>c.id===cid)?.Phase==='En cours','La séance doit être en cours.');
  await write55(f,sel,cid,payload);
  if(e===epoch55){
   dirty55=false;
   status55('Brouillon enregistré dans Grist à '+new Date().toLocaleTimeString('fr-FR'));
   const list=document.querySelector('.colL');if(list)list.innerHTML=listHtml();
   window.vigRefresh?.()
  }
  return true
 }catch(err){status55('Non enregistré · '+err.message);return false}
 finally{inFlight55=null}
 })();return inFlight55;
}
async function manual55(next){
 if(busy3||!S.form||validating55)return;
 validating55=true;document.getElementById('app').inert=true;try{
 if(inFlight55&&!await inFlight55)return;
 const f=S.form,c=session55();
 if(c?.Phase!=='En cours'){status55('Démarrez ou rouvrez la séance.');return}
 if(!meaningful55(f)){status55('Fiche vide · saisissez une observation ou une décision.');return}
 if(dirty55&&!await persist55())return;
 const tasks=[...f.newActs];
 if(f.draft.d.trim()||f.draft.r||f.draft.e)tasks.push(f.draft);
 if(f.tracking==='yes')tasks.push({d:f.Action,r:f.Responsable,e:f.due});
 const reason=!f.Statut?'Choisissez un statut.':(f.Statut!=='Levée de veille'&&!f.Action.trim())?'Précisez la décision.':
 tasks.some(t=>!t.d.trim()||!t.r||!t.e||dsec(t.e)<c.Date)?'Complétez la tâche ou retirez-la.':f.Reexamen&&dsec(f.Reexamen)<c.Date?'Corrigez la date de réexamen.':'';
 if(reason){
  if(!pending55(S.sel)){change55();if(!await persist55())return}
  status55('Brouillon conservé · '+reason);
  if(next){const n=candidates().find(x=>!x.done&&x.e.id!==S.sel);if(n)pick(n.e.id)}
  return
 }
 await saveSuivi(next)
 }finally{validating55=false;document.getElementById('app').inert=false}
}
async function discard55(){
 if(validating55||inFlight55||busy3||!S.form||session55()?.Phase!=='En cours'||!confirm(pending55(S.sel)?'Abandonner ce brouillon partagé et retrouver la dernière décision validée ?':'Annuler les modifications non enregistrées ?'))return;
 clearTimeout(timer55);
 await locked3(async()=>{if(pending55(S.sel))await write55(S.form,S.sel,S.cellId,'');dirty55=false;S.form=initForm(S.sel);render()})
}
function history55(id){
 const s=suiviOf(id,S.cellId),r=lookup55(id);
 let log=[];try{log=JSON.parse(s?.Journal||'[]')}catch{}
 return '<div class="state55"><strong id="draft55" role="status">'+esc(dirty55?'Modifications en attente':state55(id))+'</strong>'+
 (r?.Texte?' · Brouillon partagé du '+esc(new Date(Number(r.Version.split('-')[0])).toLocaleString('fr-FR')):'')+
 ' <button id="discard55" type="button" class="btn2" data-act="discard55" '+(dirty55||r?.Texte?'':'hidden')+'>'+(r?.Texte?'Abandonner le brouillon':'Annuler la saisie locale')+'</button>'+
 (log.length?'<details><summary>Historique des validations ('+log.length+')</summary>'+log.slice().reverse().map(v=>'<p>'+esc(v.date)+' · '+esc(v.statut)+' · '+esc(v.action)+'</p>').join('')+'</details>':'')+'</div>'
}

function completeDecision(s,c=cellById(S.cellId)){
 return !!(s&&s.Eleve&&(s.Statut==='Levée de veille'||String(s.Action||'').trim())&&STAT.includes(s.Statut)&&(s.Reexamen==null||s.Reexamen===''||s.Reexamen===0||(Number.isFinite(s.Reexamen)&&c&&s.Reexamen>=c.Date)))
}
function candidates(){
  var cid=S.cellId,out=[];
  S.eleves.forEach(function(e){
    if(!e.Nom2)return;
    var done=!pending55(e.id)&&completeDecision(suiviOf(e.id,cid));
    if(pending55(e.id)||suiviOf(e.id,cid)||(!['Clôturée','Historique'].includes((cellById(cid)||{}).Phase)&&(e.A_examiner===true||S.extra[e.id])))out.push({e:e,done:done,p:prio(e)});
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
  return restored55(f,eid);
}
function pick(id){if(dirty55||inFlight55)return;S.sel=id;S.step=1;S.msg='';S.err='';S.form=initForm(id);render();}
function load(){
  return Promise.all(['Cellules','Eleves','Suivis','Personnels','Actions','Brouillons'].map(function(n){return grist.docApi.fetchTable(n);})).then(function(a){
    if(!a[0].Phase)throw Error('Colonne Cellules.Phase manquante');S.cells=toRows(a[0]).filter(function(c){return c.Numero;}).sort(function(x,y){return x.Numero-y.Numero;});
    stash=toRows(a[5]);S.eleves=toRows(a[1]);S.suivis=toRows(a[2]);S.actions=toRows(a[4]);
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
  var c=cellById(S.cellId),opts=S.cells.map(function(x){return '<option value="'+x.id+'"'+(x.id===S.cellId?' selected':'')+'>Cellule de veille '+x.Numero+(x.Date?' · '+dfr(x.Date):'')+'</option>';}).join('');
  var info='';
  if(c){info='Cellule de veille '+c.Numero+' · '+(c.Date?dfr(c.Date):'date à renseigner')+' · '+lst(c.Presents).length+' présent(s)'+(lst(c.Excuses).length?' · '+lst(c.Excuses).length+' excusé(s)':'');}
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
    return '<button type="button" class="stu'+(S.sel===e.id?' cur':'')+'" data-act="pick" data-id="'+e.id+'"><div class="r"><b>'+(x.done?'✓ ':'')+esc(ident(e))+'</b><span class="lab">'+esc(e.Classe_norm||e.Classe||'')+'</span></div><div style="margin-top:4px">'+(x.done?'<span class="chip grn">Traité en cellule de veille</span>':'<span class="chip '+pk(x.p)+'">'+esc(state55(e.id))+' · '+esc(reasonOf(e))+'</span>')+'</div></button>';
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
  var e=eleveById(S.sel);if(e&&session55()?.Phase!=='En cours')return '<div class="card pad"><h2>'+esc(ident(e))+'</h2><p>'+esc(suiviOf(e.id,S.cellId)?.Action||'Aucune décision enregistrée')+'</p>Pour saisir, démarrez ou rouvrez la séance.</div>';if(!e)return '<div class="card pad lab" style="padding:28px">'+(S.cells.length===0?'Bienvenue. Cliquez sur « Nouvelle cellule » pour ouvrir la première séance, puis choisissez un élève dans la liste.':'Choisissez un élève dans la liste pour commencer son suivi.')+'</div>';
  var h=hist(e.id),chips=h.map(function(x){return '<span class="chip '+stK(x.s.Statut)+'">Cellule de veille '+x.c.Numero+' · '+esc(x.s.Statut||'—')+'</span>';}).join(' ');
  var since=(e.En_veille===true&&e.Entree_en_veille)?' · en veille depuis le '+dfr(e.Entree_en_veille)+' ('+num(e.Jours_en_veille)+' jours)':'';
  var pv=prevSuivi(e.id),pvTxt=pv?('<b>Décision précédente (Cellule de veille '+pv.c.Numero+') :</b> '+esc(pv.s.Action||'aucune action notée')+(pv.s.Responsable?' · '+esc(persName(pv.s.Responsable)):'')+(pv.s.Reexamen?' · réexamen prévu le '+dfr(pv.s.Reexamen):'')):'Première inscription en cellule de veille.';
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
    +history55(e.id)+'<div class="steps">'+steps+'</div>'+body

   +'<div class="bar">'+(S.err?'<div class="errb">'+esc(S.err)+'</div>':'')+(S.msg?'<div class="okb">'+esc(S.msg)+'</div>':'')+(!f.Statut?'<p>Sans statut, la fiche reste en brouillon.</p>':f.Statut!=='Levée de veille'&&!f.Action.trim()?'<p>Ajoutez la mesure destinée au PP pour valider cette décision.</p>':'')+'<div class="row" style="flex-wrap:wrap">'+nav+'<span class="sp"></span><button type="button" class="btn" data-act="save" data-v="next">Enregistrer et passer au suivant</button><button type="button" class="btn2" data-act="save" data-v="stay">'+(f.Statut?'Enregistrer':'Enregistrer le brouillon')+'</button></div></div></div>';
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
function reportButton56(){return '<button class="pp55" type="button" data-report56>Restituer la séance</button> '}
document.addEventListener('click',e=>{if(!e.target.closest('[data-report56]')||!guard55())return;
if(document.querySelector('[data-vig="mask"]')?.textContent.includes('Afficher les élèves')){alert('Réaffichez les noms avant de restituer la séance.');return}
showReport56()});
function ppButton55(label='Préparer les courriels aux PP'){return '<button type="button" class="pp55" data-open-pp>'+label+'</button>'}
let ppLoad55;
document.addEventListener('click',async ev=>{
 if(!ev.target.closest('[data-open-pp]')||!guard55())return;
 if(document.querySelector('[data-vig="mask"]')?.textContent.includes('Afficher les élèves')){alert('Réaffichez les noms avant de préparer un courriel.');return}
 let dialog=document.getElementById('ppDialog');
 if(!dialog){
 dialog=document.createElement('dialog');dialog.id='ppDialog';dialog.setAttribute('aria-label','Communiquer avec les PP');
 dialog.innerHTML='<button class="pp55" type="button">Fermer et revenir</button><div></div>';
 dialog.firstChild.onclick=()=>dialog.close();document.body.appendChild(dialog);
 const root=dialog.lastChild.attachShadow({mode:'open'});root.innerHTML="<style>*{box-sizing:border-box}body{margin:0;background:#F4F5FA;font-family:Inter,system-ui,sans-serif;font-size:14px;color:#161A33}#app{padding:12px 16px}.bar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.sp{flex:1}select{font:inherit;padding:8px 10px;border:1px solid #C5CAD9;border-radius:8px;background:#fff}button{font:inherit;font-weight:600;border:0;color:#fff;background:#000091;border-radius:8px;padding:10px 18px;cursor:pointer}.chk{background:#FEF0C7;color:#93370D;border-radius:8px;padding:8px 12px;margin-bottom:10px}.cls{background:#fff;border:1px solid #DCDFEA;border-radius:8px;padding:8px 12px;margin-bottom:8px}.ct{font-weight:700;margin-bottom:4px}.el{display:inline-block;margin:2px 14px 2px 0}.prev{background:#fff;border:1px solid #DCDFEA;border-radius:10px;padding:14px;overflow:auto}.prev .pg{border-bottom:2px dashed #C5CAD9;margin-bottom:14px}.prev table{border-collapse:collapse;width:100%;font-size:13px}.prev th,.prev td{border:1px solid #999;padding:5px 7px;text-align:left;vertical-align:top}.prev th{background:#E8EAF6}.prev h1{font-size:18px;margin:0 0 4px}.prev .mut{color:#555}.prev .conf{font-size:12px;color:#555}.err{background:#FEE4E2;color:#B42318;padding:8px 12px;border-radius:8px}</style><div id=\"msg\"></div><div id=\"app\">Chargement…</div>\n<style media=\"screen\">body{font-family:system-ui,sans-serif;background:#f3f6f7;color:#152e38}#app{max-width:1480px;margin:auto;padding:16px}.ctl{border-left:4px solid #08786d;padding:15px;background:white;margin:0 0 16px}.ctl strong{color:#006458;font-size:18px}.ctl summary{margin-top:12px;cursor:pointer;font-weight:600}.ctl p{padding:8px 0;border-bottom:1px solid #dfe8e9}#notice3{color:#912c12;font-weight:600}.btn,.stu.cur{background:#005e58!important;color:white}.stu.cur .lab{color:white}.row,.r,.bar,.actr{flex-wrap:wrap}button:focus-visible{outline:3px solid #db681d;outline-offset:3px}input,select,textarea,.colL,.colR{max-width:100%;min-width:0}#app{overflow:auto}@media(max-width:680px){#app .grid2{grid-template-columns:1fr}.lst{max-height:230px;overflow:auto}}</style><style>#app{max-width:1060px}h1{font-size:clamp(21px,3vw,30px);letter-spacing:-.03em}.line{display:block;padding:10px 0;border-bottom:1px solid #e1ecea;overflow-wrap:anywhere;cursor:pointer}input[type=checkbox]{accent-color:#006458;margin-right:10px}textarea{width:100%;padding:12px;font:inherit;border:1px solid #98b3b0;border-radius:6px}.bar label{flex:1;min-width:0}.bar select{display:block;width:100%;margin-top:7px}.ctl button{margin-top:16px;background:#006458;color:white;white-space:normal}button:disabled{opacity:.5;cursor:default}.prev{overflow:auto}.ctl{line-height:1.55}.ctl p{margin:6px 0} @media(max-width:640px){.bar{display:block}.bar label{display:block;margin-bottom:12px}#app{padding:8px}}@media print{#app>:not(.prev){display:none!important}.prev{overflow:visible}}\n</style><style>#lot55 button{background:#e2eef7;color:#173959}#lot55 button[aria-pressed=true]{background:#00645e;color:white}#prior55:not(:empty){border-left:4px solid #b66213;padding:12px;background:#fff2df}#app button:disabled{opacity:.52}#app textarea{width:100%;font:inherit}</style>";
 ppLoad55=(()=>{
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
  else{try{window.print();}catch(e2){root.getElementById('msg').innerHTML='<div class="err">Impression bloquée : autorisez les fenêtres surgissantes pour ce site.</div>';}}
}
function sourceCVE(s){let c=s&&by(S.cells,s.Cellule);return c?'Cellule de veille '+c.Numero+' · '+dfr(c.Date):'Séance à vérifier'}
function warning(){return S.cells.filter(c=>c.Numero&&!['Clôturée','Historique'].includes(c.Phase)).map(c=>'<div class="ctl">Cellule de veille '+esc(c.Numero)+' · '+esc(c.Phase||'à préparer')+' — décisions exclues tant que cette séance reste ouverte.</div>').join('')}
let meeting=0, generation=0;
const el=id=>root.getElementById(id);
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
  root.querySelectorAll('[data-group]').forEach(b=>{const g=gs[+b.dataset.group];b.setAttribute('aria-pressed',String(ready.includes(g)));b.onclick=()=>{S.cls=g.c;render()}})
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
 const boxes=Array.from(root.querySelectorAll('[data-s]')),stamp=stamp55(g);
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
  root.querySelectorAll('[data-e]').forEach(x=>x.onchange=()=>{S.off[x.dataset.e]=!x.checked;render()});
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
return load;

})();
 }
 dialog.showModal();dialog.scrollTop=0;await ppLoad55()
});
function nav3(){
 const c=cellById(S.cellId);
 if(!c)return '';
 let phase=c.Phase||'À qualifier';
 let missing=S.eleves.filter(e=>e.En_veille===true&&!e.Reexamen_prevu);
 let loose=S.suivis.filter(s=>s.Est_dernier===true&&s.Statut!=='Levée de veille'&&String(s.Action||'').trim()&&!S.actions.some(a=>a.Suivi===s.id));
 let pending=S.actions.filter(a=>!['Réalisée','Abandonnée'].includes(a.Statut));
 let change=(key,label)=>'<button type="button" class="btn2" data-phase="'+key+'">'+label+'</button>';
 return '<section class="ctl"><div class="row"><strong>'+esc(phase)+'</strong>'+ (['Clôturée','Historique'].includes(phase)?reportButton56()+ppButton55()+change('En cours','Rouvrir la séance'):change('En préparation','Préparer')+change('En cours','Démarrer')+change('Clôturée','Clôturer'))+'</div><div role="status" id="notice3"></div><details><summary>Suivi global · '+missing.length+' réexamens à la prochaine cellule · '+loose.length+' décisions à vérifier · '+pending.length+' actions ouvertes</summary><h3>Réexamens sans date</h3>'+missing.map(e=>'<p>'+esc(ident(e))+' · '+esc(e.Classe_norm)+'</p>').join('')+'<h3>Dernières décisions sans action enregistrée</h3><p>Vérifier la décision avec son responsable avant de créer une tâche.</p>'+loose.map(s=>'<p>'+esc(ident(eleveById(s.Eleve)||{}))+' · '+esc(s.Action)+' <button class="btn2" data-review="'+s.id+'">Examiner la décision</button></p>').join('')+'<h3>Actions ouvertes</h3>'+pending.map(a=>'<p>'+esc(a.Description)+' · '+esc(persName(a.Responsable)||'À attribuer')+' · '+(dfr(a.Echeance)||'À dater')+' · '+esc(a.Statut)+' <button class="btn2" data-complete="'+a.id+'">Marquer réalisée</button></p>').join('')+'</details></section>'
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
 const t=ev.target.dataset;if((t.review||t.complete)&&!guard55())return;
 if(t.review){
 const s=S.suivis.find(s=>s.id===+t.review);
 if(!confirm('Ouvrir cette décision ? La saisie en cours non enregistrée sera perdue.'))return;
 S.cellId=s.Cellule;pick(s.Eleve);S.step=2;render();return
 }
 if(t.complete&&confirm('Confirmer la réalisation effective de cette action ?'))return locked3(async()=>{
 const task=(await rows3('Actions')).find(a=>a.id===+t.complete);
 check3(task&&task.Statut===S.actions.find(a=>a.id===task.id).Statut,'Action modifiée entre-temps.');
 await run3([['UpdateRecord','Actions',task.id,{Statut:'Réalisée'}]]);await load()});
 if(t.phase&&!guard55())return; if(t.phase)locked3(async()=>{
 let c=(await rows3('Cellules')).find(c=>c.id===S.cellId);
 check3(c&&c.Phase===cellById(S.cellId).Phase,'Séance modifiée entre-temps.');
 if(t.phase!=='En préparation'){
 check3(c.Date&&dstr(c.Date)<=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})&&lst(c.Presents).length,'Vérifier la date et les présences.');
 }
 let items=(await rows3('Suivis')).filter(s=>s.Cellule===c.id);
 if(t.phase==='Clôturée'){
 const drafts=(await rows3('Brouillons')).filter(r=>r.Cellule===c.id&&r.Texte);
 check3(!drafts.length,drafts.length+' brouillon(s) à reprendre. Enregistrez ou abandonnez chaque brouillon.');
 check3(items.length,'Aucun suivi à clôturer.');
 check3(new Set(items.map(s=>s.Eleve)).size===items.length,'Doublon de suivi à vérifier.');
 const left=items.filter(s=>!completeDecision(s,c)).length;
 check3(!left,left+' fiche(s) à compléter. Vérifiez le statut, la mesure et les dates renseignées à l’étape 2. Une date vide est acceptée.');
 }
 if(t.phase==='Clôturée'){
 const pending=candidates().filter(x=>!items.some(s=>s.Eleve===x.e.id&&completeDecision(s))).length;
 if(pending&&!confirm(pending+' dossier(s) sans décision dans la liste. Clôturer tout de même ? Ces dossiers ne figureront pas dans les décisions de cette séance.'))return;
 }
 if(t.phase==='En préparation')check3(!(await rows3('Brouillons')).some(r=>r.Cellule===c.id&&r.Texte),'Reprenez les brouillons avant de quitter la séance.');
 if(t.phase==='En préparation')check3(!items.some(s=>s.Statut),'Des suivis sont déjà renseignés.');
 if(!confirm('Passer la cellule de veille '+c.Numero+' à « '+t.phase+' » ? Les saisies non enregistrées seront perdues.'))return;

 const updates=[],phase={Phase:t.phase};
 if(t.phase==='Clôturée'){
 const pupils=await rows3('Eleves'),date=new Date().toISOString();
 const final=(await rows3('Suivis')).filter(s=>s.Cellule===c.id);
 check3(JSON.stringify(items)===JSON.stringify(final)&&!(await rows3('Brouillons')).some(r=>r.Cellule===c.id&&r.Texte),conflict55);
 for(const s of items){
 const e=pupils.find(p=>p.id===s.Eleve);
 check3(e&&String(e.Classe||'').trim(),'Classe manquante. Vérifiez la base élèves avant clôture.');
 const snap={date,classe:e.Classe.trim(),pp:e.Prof_principal||'',statut:s.Statut,action:s.Action||''};
 updates.push(['UpdateRecord','Suivis',s.id,{PhotoPP:JSON.stringify(snap)}])
 }
 phase.Cloture=JSON.stringify({date,reports:candidates().filter(x=>!items.some(s=>s.Eleve===x.e.id)).map(x=>x.e.id)})
 }
 updates.push(['UpdateRecord','Cellules',c.id,phase]);await run3(updates);

S.sel=null;S.form=null;S.panel=null;await load()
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

 const version=token55(),date=new Date().toLocaleString('fr-FR');
 const previous=current[0];let journal=JSON.parse(previous?.Journal||'[]');
 journal.push({date,statut:f.Statut,action:f.Action});
 o.Journal=JSON.stringify(journal);o.Revision=version;
 const draftNow=lookup55(sel,await rows3('Brouillons'));
 check3((draftNow?.Version||'')===f.base55,conflict55);
 const op=previous?['AddOrUpdateRecord','Suivis',{id:f._id,Revision:previous.Revision||''},o,{add:false,on_many:'none'}]:
 ['AddOrUpdateRecord','Suivis',{Eleve:sel,Cellule:cid},o,{update:false,on_many:'none'}];
 await run3([op]);
 const check=(await rows3('Suivis')).filter(r=>r.Cellule===cid&&r.Eleve===sel);
 check3(check.length===1&&check[0].Revision===version,conflict55);
 f._id=check[0].id;f.original3=check[0];
 const ops=[];

 for(const a of tasks)if(!existing.some(b=>b.Suivi===f._id&&String(b.Description).trim().toLowerCase()===a.d.trim().toLowerCase()&&b.Responsable===a.r&&b.Echeance===dsec(a.e)))ops.push(['AddRecord','Actions',null,{Suivi:f._id,Description:a.d.trim(),Responsable:a.r,Echeance:dsec(a.e),Statut:'À faire'}]);
 if(f.Statut)for(const r of await rows3('Signalements'))if(r.Eleve===sel&&r.Cellule_integree===cid&&r.Statut==="À l'ordre du jour")ops.push(['UpdateRecord','Signalements',r.id,{Statut:'Traité'}]);
 if(ops.length)await run3(ops);await write55(f,sel,cid,'');await load();S.err='';S.form=initForm(sel);
 if(next){const n=candidates().find(x=>!x.done&&x.e.id!==sel);if(n)pick(n.e.id)}
 S.msg=!f.Statut?'Brouillon enregistré. Choisissez un statut à l’étape 2 avant la clôture.':'Suivi enregistré. '+ops.filter(x=>x[1]==='Actions').length+' nouvelle(s) action(s).';render()
 })
}
document.addEventListener('input',function(ev){
  var t=ev.target,k=t.getAttribute&&t.getAttribute('data-f');var nn=t.getAttribute&&t.getAttribute('data-n');if((nn||k)&&S.form)change55();if(nn&&S.form){S.form.draft[nn]=(nn==='r')?(+t.value):t.value;return;}
  if(k&&S.form){S.form[k]=(k==='Responsable')?(+t.value):t.value;return;}
  if(t.getAttribute&&t.getAttribute('data-q')!==null){S.q=t.value;renderSearch();return;}
  var p=t.getAttribute&&t.getAttribute('data-p');if(p&&S.panel){S.panel[p]=t.value;}
});
document.addEventListener('change',function(ev){
  var t=ev.target;
  if(t.id==='cellsel'){if(!guard55()){t.value=S.cellId;return}S.cellId=+t.value;S.sel=null;S.form=null;S.msg='';S.err='';render();}
});
document.addEventListener('click',function(ev){
  var t=ev.target.closest?ev.target.closest('[data-act]'):null;if(!t)return;
  var a=t.getAttribute('data-act'),k=t.getAttribute('data-k'),v=t.getAttribute('data-v');
  if(a==='discard55'){discard55();return}
 if(['pick','add','pnew','pedit'].includes(a)&&!guard55())return;
 if(['set','tog','addact','delact'].includes(a))change55();
 if(a==='pick'){pick(+t.getAttribute('data-id'));}
  else if(a==='add'){var id=+t.getAttribute('data-id');S.extra[id]=true;S.q='';pick(id);}
  else if(a==='set'){S.form[k]=(S.form[k]===v&&k==='Realisee')?'':v;S.err='';render();}
  else if(a==='tog'){S.form[k]=!S.form[k];render();}
  else if(a==='step'){S.step=+v;S.err='';render();}
  else if(a==='addact'){var dr=S.form.draft;if(!dr.d.trim()){S.err="Décrivez l’action avant de l’ajouter.";render();return;}S.form.newActs.push({d:dr.d.trim(),r:dr.r,e:dr.e});S.form.draft={d:'',r:0,e:''};S.err='';render();}
  else if(a==='delact'){S.form.newActs.splice(+v,1);render();}
  else if(a==='save'){manual55(v==='next');}
  else if(a==='pedit'){openPanel('edit');}
  else if(a==='pnew'){openPanel('new');}
  else if(a==='pcancel'){S.panel=null;render();}
  else if(a==='psave'){saveCell();}
  else if(a==='ptog'){var arr=S.panel[k],val=(k==='niv')?v:+v,i=arr.indexOf(val);if(i>=0)arr.splice(i,1);else arr.push(val);render();}
});
grist.onRecords(function(){if(!busy3&&!dirty55&&!inFlight55&&!validating55&&!S.form&&!S.panel)load();});
load();

;(()=>{
const $=id=>document.getElementById(id),desk=$('desk'),nav=$('vig').querySelector('nav'),pages=['Piloter','Préparer','Conduire','Agir','Suivre','Évaluer'],h=esc,empty='<small>Aucun élément.</small>',btn=(label,k,v='',cl='')=>'<button class="'+cl+'" data-vig="'+k+'" data-val="'+h(v)+'">'+h(label)+'</button>',date=t=>t?new Date(t*1000).toLocaleDateString('fr-FR',{timeZone:'UTC'}):'Sans date',day=()=>Date.parse(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'}))/1000;

let inbox55=[],threads55=[],registry55=[],working55=false;
const class55=v=>String(v||'').trim().toUpperCase().replace(/[\s.-]/g,'').replace(/^([3-6])(?:ÈME|EME|E|°|ᵉ)(?=[A-Z0-9])/,'$1');
const uniq55=a=>[...new Set(a.filter(Boolean))].sort();
function simulate55(raw){
 const lines=raw.trim().split(/\r?\n/).filter(x=>x.trim());
 if(lines.length<2)throw Error('Copiez les en-têtes et au moins un élève.');
 const sep=lines[0].includes('\t')?'\t':lines[0].includes(';')?';':',';
 const split=l=>{
  let q=false,out=[''];for(let i=0;i<l.length;i++){
   let c=l[i];if(c==='"'){if(q&&l[i+1]==='"'){out[out.length-1]+=c;i++}else q=!q}
   else if(c===sep&&!q)out.push('');else out[out.length-1]+=c
  }
  if(q)throw Error('Guillemets non fermés. Vérifiez le fichier.');
  return out.map(v=>v.trim())
 };
 const norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const header=split(lines.shift()).map(norm);
 const map=[['nom','nom2','nomdefamille','nomusage','nomdusage','nomdenaissance'],['prenom','prenom2','prenoms'],['classe','division'],['pp','profprincipal','professeurprincipal','professeursprincipaux']].map(names=>{
  const cols=header.flatMap((v,i)=>names.includes(v)?[i]:[]);
  if(cols.length!==1)throw Error('Colonne absente ou ambiguë · '+names[0]+'. En-têtes attendus : Nom, Prénom, Classe, PP.');
  return cols[0]
 });
 let rows=[],seen=new Set(),profs=new Map();
 lines.forEach((line,i)=>{
  const cells=split(line),[Nom2,Prenom2,Classe,Prof_principal]=map.map(k=>cells[k]);
  if(cells.length!==header.length||![Nom2,Prenom2,Classe,Prof_principal].every(v=>v&&v.length<150&&!/^[=+@-]/.test(v)))throw Error('Ligne '+(i+2)+' · valeur manquante ou à vérifier.');
  const id=norm(Nom2)+'|'+norm(Prenom2)+'|'+class55(Classe);
  if(seen.has(id))throw Error('Ligne '+(i+2)+' · doublon ou homonyme. Vérifiez avant import.');
  seen.add(id);
  const c=class55(Classe);if(!c||c.length>16||!/[0-9]/.test(c)||!/^[-A-Z0-9]+$/.test(c))throw Error('Ligne '+(i+2)+' · code classe à vérifier.');
  if(profs.has(c)&&profs.get(c)!==norm(Prof_principal))throw Error('Professeurs principaux différents pour '+c);
  profs.set(c,norm(Prof_principal));rows.push({Nom2,Prenom2,Classe:c,Prof_principal})
 });
 return rows
}
function import55(){
 if(demo43||mask)return '';
 return '<details class="box55"><summary>Direction · Importer depuis PRONOTE et préparer les classes</summary><p>Dans un espace privé, copiez depuis le tableur les colonnes Nom, Prénom, Classe et PP avec leurs en-têtes. CSV UTF-8 ou texte tabulé. Le premier import exige une base vide. Pour une base remplie, utilisez les outils Grist sur une copie.</p><input type="file" id="csv55" accept=".csv,.tsv,.txt"><textarea id="paste55" rows="4" style="width:100%" aria-label="Liste à vérifier"></textarea><button type="button" id="preview55">Simuler sans enregistrer</button><div id="result55" role="status"></div><button hidden id="write55">Confirmer le premier import</button><hr><p>Publiez seulement les codes des classes dans le référentiel enseignant. Les anciens codes inutiles se retirent dans Direction → Classes.</p><button id="sync55">Ajouter les classes manquantes</button></details>'
}
function wire55(){
 const area=$('paste55');if(!area)return;
 const out=$('result55'),write=$('write55');let preview=null;
 area.oninput=()=>{preview=null;write.hidden=true;out.textContent=''};
 $('csv55').onchange=async e=>{if(e.target.files[0]){area.value=await e.target.files[0].text();area.oninput()}};
 $('preview55').onclick=()=>{area.oninput();try{
  preview=simulate55(area.value);out.innerHTML='<b>'+preview.length+' élèves · '+uniq55(preview.map(r=>r.Classe)).length+' classes</b><p>Aperçu des cinq premières lignes</p>'+preview.slice(0,5).map(r=>Object.values(r).map(h).join(' · ')).join('<br>');write.hidden=!!S.eleves.length||!manual43.has(1);
  if(write.hidden)out.innerHTML+='<p>Pour importer, confirmez les contrôles d’accès à l’étape 2 sur une base vide.</p>'
 }catch(e){out.textContent=e.message}};
 async function commit(importing){
  if(working55)return;working55=true;
  try{
   const existing=await rows3('Eleves');
   if(importing&&(!preview||existing.length||!manual43.has(1)))throw Error('Vérifiez les droits et la base vide.');
   const list=importing?preview:existing,reg=await rows3('Classes');
   const classes=uniq55(list.map(e=>class55(e.Classe))).filter(c=>!reg.some(r=>class55(r.Classe)===c));
   if(classes.some(c=>!/^([A-Z0-9]{1,16})$/.test(c)||!/[0-9]/.test(c)))throw Error('Vérifiez les codes classe avant publication.');
   if(!classes.length&&!importing){out.textContent='Le référentiel contient déjà toutes les classes.';return}
   if(!confirm((importing?'Importer '+list.length+' élèves et ':'')+'Ajouter ces codes visibles par les enseignants habilités ? '+classes.join(', ')))return;
   const ops=classes.map(Classe=>['AddOrUpdateRecord','Classes',{Classe},{},{update:false,on_many:'none'}]);
   if(importing)ops.push(['BulkAddRecord','Eleves',list.map(()=>null),Object.fromEntries(Object.keys(list[0]).map(k=>[k,list.map(r=>r[k])]))]);
   await run3(ops);area.value='';await load();alert('Enregistrement effectué. Contrôlez les effectifs et les classes.')
  }catch(e){out.textContent='Import interrompu · '+e.message+' Vérifiez les données avant toute nouvelle tentative.'}finally{working55=false}
 }
 write.onclick=()=>commit(true);$('sync55').onclick=()=>commit(false)
}
function overview55(){
 const recent=inbox55.filter(x=>!x.Etat).length,wait=inbox55.filter(x=>threads55.filter(t=>t.Demande===x.id).sort((a,b)=>b.Horodatage-a.Horodatage||b.id-a.id)[0]?.Origine==='Enseignant').length;
 const active=stash.filter(r=>r.Texte).length;
 return '<section class="box55"><b>Demandes enseignantes</b> · '+recent+' à rattacher · '+wait+' dernier(s) message(s) enseignant · '+inbox55.filter(x=>x.Etat==='En suivi').length+' en suivi<br><small>Ouvrez Cellule · GPDS pour répondre ou rattacher. Cliquez sur Actualiser pour relire les demandes.</small><p>'+active+' brouillon(s) de séance · '+registry55.length+' classe(s) proposées au formulaire</p></section>'
}
function year55(){
 const year=String(params.Annee_scolaire||'').trim(),y=Number(year.slice(0,4));
 if(!/^\d{4}-\d{4}$/.test(year)||year!==y+'-'+(y+1))return '<p>Vérifiez l’année avant de préparer la rentrée.</p>';
 const end=Date.UTC(y+1,8,1)/1000,start=Date.UTC(y,8,1)/1000;
 const cells=S.cells.filter(c=>c.Date>=start&&c.Date<end),ids=new Set(cells.map(c=>c.id));
 const final=cells.filter(c=>['Clôturée','Historique'].includes(c.Phase)&&c.Date<=day()).sort((a,b)=>a.Date-b.Date||a.Numero-b.Numero);
 const last=new Map();
 for(const c of final)for(const s of S.suivis)if(s.Cellule===c.id&&s.Eleve&&STAT.includes(s.Statut))last.set(s.Eleve,s);
 const active=[...last.values()].filter(s=>s.Statut!=='Levée de veille');
 const follow=new Set(S.suivis.filter(s=>ids.has(s.Cellule)).map(s=>s.id));
 const todo=S.actions.filter(a=>follow.has(a.Suivi)&&['À faire','En cours'].includes(a.Statut));
 const drafts=stash.filter(r=>ids.has(r.Cellule)&&r.Texte);
 const missing=S.cells.filter(c=>!c.Date).length;
 return '<details class="box55"><summary>Préparer la rentrée '+(y+1)+' · '+active.length+' dossier(s) à réexaminer</summary>'+
 '<p>Dernière décision validée par élève sur les séances clôturées ou historiques de '+year+'. Une levée de veille retire le dossier de cette liste.</p>'+
 '<p>'+drafts.length+' brouillon(s) à reprendre · '+(cells.length-final.length)+' séance(s) hors bilan · '+todo.length+' action(s) à vérifier · '+missing+' séance(s) sans date dans la base.</p>'+
 (mask?'Identités masquées.':active.map(s=>'<p>'+btn(name(s.Eleve),'profile',s.Eleve)+' · '+h(s.Statut)+' · '+(s.Reexamen?'Réexamen le '+date(s.Reexamen):'Prochain point à fixer')+'</p>').join(''))+
 '<ol><li>Réglez les dossiers en attente puis archivez le bilan dans votre espace privé.</li><li>Ouvrez un modèle Installation vierge pour '+(y+1)+'-'+(y+2)+'. Contrôlez les habilitations, les personnels, les classes et les PP.</li><li>Décidez en équipe des seuls suivis à reprendre. Vérifiez chaque identité et fixez les prochaines échéances.</li></ol>Aucun transfert ni effacement automatique.</details>'
}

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
 ['Vérifier le partage',manual43.has(1),'Sur une copie fictive, lisez le mode d’emploi 5.6.0. Testez les habilitations avant de partager. Vérifiez qui peut consulter et modifier le document. Vérifiez aussi que le lien public est désactivé.',manual(1,'J’ai testé chaque profil avec des comptes distincts.')],
 ['Régler l’année scolaire',r.valid,'Le bilan va du 1er septembre au 31 août. Vérifiez l’année proposée. Si des séances existent déjà, passez par Paramètres et référentiels.',S.cells.length?'Année enregistrée · '+h(year):'<label>Année de rentrée <input id="year43" type="number" min="2000" max="2199" value="'+(r.valid?year.slice(0,4):new Date().getFullYear())+'"></label> '+change('year','Enregistrer l’année')],
 ['Renseigner les personnels',r.named>0,'Dans la colonne de gauche, ouvrez Personnels. Remplacez les intitulés génériques dans Nom, conservez la fonction et vérifiez la case Actif. Revenez dans Accueil.',r.named+' personne(s) active(s) avec un nom distinct de la fonction.'],
 ['Importer les élèves',S.eleves.length>0&&!r.incomplete,'Dépliez « Direction · Importer depuis PRONOTE » sous les étapes. Simulez le premier import ou ajoutez les classes manquantes après un import Grist.',(!manual43.has(1)?'<b>Vérifiez d’abord les accès à l’étape 2.</b>':'<a target="_blank" rel="noopener" href="https://github.com/julientexier86/cellule-de-veille-grist/raw/v5.6.0/modele/gabarit-import-eleves.xlsx">Télécharger le gabarit Excel</a>')+'<p>'+S.eleves.length+' élève(s) · '+r.incomplete+' ligne(s) sans nom, prénom ou classe.</p>'],
 ['Vérifier les PP',!!r.classes&&!r.conflicts.length&&!r.incomplete,'Dans Base élèves, renseignez Prof_principal de façon identique pour tous les élèves de chaque classe. Le contrôle repère les cases vides et les noms différents.',r.classes+' classe(s)'+(r.conflicts.length?' · À vérifier : '+(mask?'noms masqués':h(r.conflicts.join(', '))):'')],
 ['Programmer la première cellule de veille',r.planned,'Dans Conduire, cliquez sur Nouvelle cellule. Choisissez la date, les niveaux et les participants, puis Enregistrer la cellule. Revenez dans Piloter pour vérifier.',change('2','Ouvrir Conduire')]
 ];
 const total=steps.filter(x=>x[1]).length;
 if(expanded43===null)expanded43=demo43||!S.cells.length;
 const title=demo43?'Découvrir VIGIE en trois exercices':'Première installation';
 let ui='<div class="top43"><div><b>'+title+'</b>'+(demo43?'<small>6 élèves fictifs · 2 classes · 3 séances</small>':'<small>'+total+(total===1?' étape':' étapes')+' sur 7 · année '+h(year||'à renseigner')+'</small><progress max="7" value="'+total+'" aria-label="Progression"></progress>')+'</div>'+change('toggle',expanded43?'Réduire':'Ouvrir')+'</div>';
 if(expanded43&&demo43){
  ui+='<div class="ex43">'+[
   ['01 · Comparer','Dans Communiquer avec les PP, choisissez le courriel de la cellule de veille 2 puis la 6A. Pour Ambre, cherchez le point du vendredi. La Cellule de veille 3 ouverte reste exclue. Ne transmettez rien.'],
   ['02 · Compléter','Dans Conduire, ouvrez la cellule de veille 3 puis Iris. Choisissez un statut et saisissez une mesure. La date de réexamen est facultative. Enregistrez et observez le compteur. '+change('2','Ouvrir Conduire')],
   ['03 · Décider','Examinez les dossiers restants, puis clôturez la cellule de veille 3. Revenez dans Communiquer avec les PP et choisissez cette séance. Pour Ambre, le point devient mensuel. '+change('5','Voir le bilan')]
  ].map(([t,d])=>'<div><b>'+t+'</b><p>'+d+'</p></div>').join('')+'</div><small>Les dates sont fictives et fixes. Pour recommencer, importez à nouveau le fichier Découverte. Pour travailler avec vos élèves, utilisez Installation.</small>';
 }else if(expanded43){
  const pos=step43<0?Math.max(0,steps.findIndex(x=>!x[1])):step43,st=steps[pos];
  ui+='<div class="layout43"><div class="list43">'+steps.map(([t,ok],i)=>'<button data-start="s'+i+'" aria-current="'+(i===pos)+'">'+(ok?'✓ ':i+1+' · ')+t+'</button>').join('')+'</div><div class="info43"><small>ÉTAPE '+(pos+1)+' / 7 · '+(pos<2?'VÉRIFICATION MANUELLE':'CONTRÔLE DES DONNÉES')+'</small><h2>'+st[0]+'</h2><p>'+st[2]+'</p><div>'+st[3]+'</div><div class="tools43">'+change('reload','Revérifier')+change(pos===6?'toggle':'s'+(pos+1),pos===6?'Revenir au tableau de bord':'Étape suivante →')+'</div></div></div><small>Les deux confirmations manuelles durent le temps de cette ouverture. Les autres contrôles lisent les tables du document.</small>';
 }
 if(expanded43&&!demo43)ui+='<div class="box55"><b>Diagnostic</b> · '+(total===7?'Étapes terminées':steps.filter(x=>!x[1]).length+' étapes à vérifier')+' · '+r.incomplete+' identités incomplètes · '+r.conflicts.length+' classes à vérifier · '+uniq55(S.eleves.map(e=>class55(e.Classe))).filter(c=>!registry55.some(x=>class55(x.Classe)===c)).length+' classes absentes du formulaire</div>';
 root.innerHTML=ui+(expanded43?import55():'');wire55();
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
 const list=(label,items,reason)=>summary(label,items.length,items.map(x=>'<div class="line44">'+btn(name(x.s.Eleve),'profile',x.s.Eleve)+'<span>'+h(reason(x))+' · Cellule de veille '+h(x.s.c.Numero)+' · '+date(x.s.c.Date)+'</span></div>').join('')||'<p>Aucun dossier dans cette catégorie.</p>');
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
 const cases=d.progress.slice().reverse().map(({s,prior})=>'<div class="line44">'+btn(name(s.Eleve),'profile',s.Eleve)+'<span>'+h(s.Statut)+' · Cellule de veille '+h(s.c.Numero)+' · '+date(s.c.Date)+'</span></div><p>'+(mask?'Détail masqué':prior?'Mesure précédente · '+h(prior.Action||'Non renseignée')+'<br>Réalisation constatée · '+h(s.Realisee||'Non évaluée'):'Aucune mesure antérieure connue pour cet épisode.')+'</p>').join('');
 const details='<details><summary>Passages avec amélioration ou levée <b>'+d.progress.length+'</b></summary><small>Un élève peut apparaître plusieurs fois. Comparez la mesure précédente et son évaluation avant de consulter le parcours.</small>'+cases+'</details>';
 return '<section class="pilot44"><h2>Évolution des suivis · '+h(d.year)+'</h2><small>Séances clôturées ou historiques au '+date(now)+' · '+d.seen+' élèves distincts. Les groupes peuvent se recouper.</small><div class="stats44">'+stat('Élèves avec amélioration',d.improved)+stat('Élèves avec levée',d.lifted)+stat('Élèves revenus en veille',d.back)+stat('Durée moyenne · '+d.durations.length+' épisodes terminés',mean)+'</div><div class="grid44"><div>'+table+'</div><div><h3>Décisions précédentes évaluées</h3>'+(d.evaluated?'<p><b>'+d.done+' sur '+d.evaluated+'</b> réalisées intégralement · '+d.partial+' partiellement · '+(d.evaluated-d.done-d.partial)+' non réalisées.</p>':'<p>Aucune décision évaluée sur la période.</p>')+'<h3>Actions liées à ces séances</h3><p>'+d.finished+' réalisées sur '+d.tasks+' enregistrées.</p><small>La durée va du premier passage connu à la levée, même si le suivi a commencé avant septembre. '+d.unknown+' levée(s) sans début connu exclue(s). Une amélioration observée ne permet pas à elle seule d’attribuer un effet à une mesure.</small></div></div>'+details+'</section>'
}

function draw(){
nav.innerHTML=pages.map((p,i)=>'<button data-vig="go" data-val="'+i+'" aria-current="'+(tab===i)+'">0'+(i+1)+'　'+p+'</button>').join('')+btn('↻ Actualiser','reload')+btn('Affichage XXL','room');
$('app').hidden=tab!==2;desk.hidden=false;
let E=S.eleves,A=S.actions,U=S.suivis,C=S.cells,F=signals.filter(x=>!['Traité','Classé'].includes(x.Statut)),closed=C.filter(c=>['Clôturée','Historique'].includes(c.Phase)&&c.Date),last=Math.max(0,...closed.map(c=>c.Date)),due=e=>e.En_veille&&e.Reexamen_prevu&&e.Reexamen_prevu<day(),sig=e=>F.some(s=>s.Eleve===e.id),prio=e=>due(e)?0:e.Reexamen_proche?1:sig(e)?2:e.Dernier_statut==='Amélioration'?4:3,queue=E.filter(e=>e.A_examiner||sig(e)||due(e)||e.Reexamen_proche).sort((a,b)=>prio(a)-prio(b)||(a.Reexamen_prevu||Infinity)-(b.Reexamen_prevu||Infinity)),labels=['Réexamen en retard','Réexamen proche','Signalement ouvert','À examiner','Amélioration à confirmer'];
let html='<div class="tools">'+btn(mask?'Afficher les élèves':'Masquer les élèves','mask')+btn('Imprimer','print')+'</div>',title=(x,y)=>'<h1>'+h(x)+'</h1><small>'+h(y)+'</small>',list=arr=>arr.map(e=>btn(name(e.id)+' · '+(e.Classe_norm||e.Classe||'—')+' · '+(e.Dernier_statut||'Premier passage'),'profile',e.id,'rowbtn')).join('')||empty;
if(tab===0){html+=reportButton56()+ppButton55()+overview55();
let incomplete=U.filter(s=>!s.Eleve||!s.Statut).length,undated=C.filter(c=>!c.Date).length;
if(incomplete||undated)html+=card('Contrôle de la reprise',undated+' séance(s) sans date · '+incomplete+' suivi(s) incomplet(s). Hors bilan. Les indicateurs reposent sur les séances historiques ou clôturées.');
let sets=[['En veille',E.filter(e=>e.En_veille)],['À examiner',queue],['Veilles longues',E.filter(e=>e.Alerte_delai)],['Actions en retard',A.filter(late)],['En amélioration',E.filter(e=>e.Dernier_statut==='Amélioration')],['Signalements ouverts',F],['Signalements après la dernière séance',F.filter(s=>s.Date_signalement>last)],['Décisions à évaluer',U.filter(s=>s.Est_dernier&&s.Action&&by(E,s.Eleve).En_veille)]];
html+=title('Vue d’ensemble',last?'Dernière séance historique ou clôturée le '+date(last):'Aucune séance clôturée')+'<div class="tiles">'+sets.map(([l,a],i)=>'<button class="tile '+([2,3].includes(i)?'hot':'')+'" data-vig="metric" data-val="'+i+'">'+l+'<b>'+a.length+'</b></button>').join('')+'</div>';
if(filter!==''){let [l,a]=sets[+filter];html+='<h2>'+l+'</h2>'+(filter==='5'||filter==='6'?a.map(s=>card(date(s.Date_signalement),s.Eleve?name(s.Eleve):'Élève à rattacher')).join('')||empty:list(filter==='7'?a.map(s=>by(E,s.Eleve)).filter(e=>e.id):a))}
html+=panel44(C,U,A);let active=E.filter(e=>e.En_veille);html+='<div class="tiles">'+bars('Veilles par classe',active.map(e=>e.Classe_norm||e.Classe))+bars('Par niveau',active.map(e=>(e.Classe_norm||e.Classe||'').slice(0,1)))+bars('Motifs du dernier suivi actif',U.filter(s=>s.Est_dernier&&by(E,s.Eleve).En_veille).flatMap(s=>MOT.filter(([k])=>s[k]).map(x=>x[1])))+'</div>'+bars('Passages par mois · séances clôturées ou historiques',U.filter(s=>s.Eleve&&s.Statut&&closed.includes(cell(s))).map(s=>new Date(cell(s).Date*1000).toISOString().slice(0,7)))}
if(tab===1){html+=title('Ordre du jour',queue.length+' dossiers · '+queue.length*minutes+' min estimées · un seul passage par élève')+select('Minutes par dossier','minutes',[3,5,8,10,15].map(x=>[x,x]),minutes)+queue.map(e=>'<article><span class="tag">'+labels[prio(e)]+'</span><h2>'+h(name(e.id))+' · '+h(e.Classe_norm||e.Classe)+'</h2><small>'+h(e.Raison_ordre_du_jour||'')+' · '+date(e.Reexamen_prevu)+'</small>'+btn('Examiner','meet',e.id)+' '+btn('Parcours','profile',e.id)+'</article>').join('')+'<h2>Signalements ouverts</h2>'+(F.map(s=>card((s.Eleve?name(s.Eleve):'À rattacher')+' · '+date(s.Date_signalement),mask?s.Statut:s.Description)).join('')||empty)}
if(tab===2){queue=candidates();let n=queue.filter(x=>x.done).length;html='<b>'+(['Clôturée','Historique'].includes((cellById(S.cellId)||{}).Phase)?'Séance clôturée':'Ordre du jour actuel')+' · '+n+' / '+queue.length+' traités</b> <progress max="'+(queue.length||1)+'" value="'+n+'"></progress> · Compte rendu dans la page 5';}
if(tab===3){let acts=A.filter(a=>(!owner||String(a.Responsable||0)===owner)&&(filter!=='late'||late(a))).sort((a,b)=>(a.Echeance||Infinity)-(b.Echeance||Infinity));html+='<div class="agir55"><b>Registre des actions</b>'+ppButton55('Communiquer avec les PP')+'</div>'+title('Registre des actions',acts.length+' actions · les changements de statut sont enregistrés dans Grist')+select('Responsable','owner',[['','Tous'],[0,'Non attribué'],...S.pers.map(p=>[p.id,p.Nom]),...Array.from(new Set(A.map(a=>a.Responsable).filter(id=>id&&!by(S.pers,id).id))).map(id=>[id,'Responsable inactif '+id])],owner)+btn(filter==='late'?'Toutes les dates':'Retards seulement','late')+'<div class="tiles">'+actStates.map((state,i)=>{let group=acts.filter(a=>(a.Statut||'À faire')===state);return '<section><b>'+state+' · '+group.length+'</b>'+group.map(a=>'<article>'+btn(name(a.Eleve||by(U,a.Suivi).Eleve),'profile',a.Eleve||by(U,a.Suivi).Eleve)+'<p>'+h(mask?'Action '+a.id:a.Description)+'</p><small>'+h(who(a.Responsable))+'</small><b class="'+(late(a)?'late':'')+'">'+(late(a)?'En retard · ':'')+date(a.Echeance)+'</b>'+select('Statut','action'+a.id,actStates.map(x=>[x,x]),state)+'</article>').join('')+'</section>'}).join('')+'</div>'}
if(tab===4){let e=by(E,person),events=[];html+=title('Parcours individuel','Du premier signalement au dernier réexamen')+select('Dossier','person',[[0,'Sélectionner'],...E.map(x=>[x.id,name(x.id)+' · '+(x.Classe_norm||x.Classe)]).sort((a,b)=>a[1].localeCompare(b[1],'fr'))],person);
if(e.id){html+=card(name(person),(e.Dernier_statut||'Aucun suivi')+' · Réexamen · '+date(e.Reexamen_prevu))+btn('Ouvrir en séance','meet',person);
for(let s of signals.filter(x=>x.Eleve===person))events.push([s.Date_signalement,'Signalement · '+s.Statut,s.Description]);
for(let s of U.filter(x=>x.Eleve===person))events.push([cell(s).Date,'Cellule de veille '+cell(s).Numero+' · '+s.Statut,[s.Observations,s.Bilan,s.Realisee,s.Objectif,s.Action,s.Responsable?who(s.Responsable):'',s.Reexamen?'Réexamen '+date(s.Reexamen):''].filter(Boolean).join(' · ')]);
for(let a of A.filter(x=>x.Eleve===person))events.push([a.Echeance,'Échéance · '+a.Statut,a.Description+' · '+who(a.Responsable)]);
html+='<div class="trail">'+(events.sort((a,b)=>a[0]-b[0]).map(([t,l,x])=>card(date(t)+' · '+l,mask?'':x)).join('')||empty)+'</div>'}}
if(tab===5){let y=Number(String(params.Annee_scolaire||'').slice(0,4)),annual=closed.filter(c=>c.Date<=day()&&String(params.Annee_scolaire).trim()===y+'-'+(y+1)&&c.Date>=Date.UTC(y,8,1)/1000&&c.Date<Date.UTC(y+1,8,1)/1000),u=U.filter(s=>s.Eleve&&s.Statut&&annual.includes(cell(s))),a=A.filter(x=>u.some(s=>s.id===x.Suivi)),r=u.filter(s=>REAL.slice(0,3).includes(s.Realisee)),count=arr=>new Set(arr.map(s=>s.Eleve).filter(Boolean)).size,ratio=(n,d)=>d?Math.round(100*n/d)+' %':'—';
html=btn('Imprimer le bilan','print')+title('Bilan annuel · '+(params.Annee_scolaire||'à configurer'),'Du 1er septembre au 31 août · séances datées, historiques ou clôturées')+'<div class="tiles">'+[['Séances',annual.length],['Élèves distincts',count(u)],['Décisions réalisées sur '+r.length+' évaluées',ratio(r.filter(s=>s.Realisee==='Réalisée').length,r.length)],['Actions réalisées sur '+a.length,ratio(a.filter(x=>x.Statut==='Réalisée').length,a.length)]].map(([l,n])=>'<section class="tile">'+l+'<b>'+n+'</b></section>').join('')+'</div>'+outcomes44(C,U,A)+bars('Motifs par passage',u.flatMap(s=>MOT.filter(([k])=>s[k]).map(x=>x[1])))+bars('Évaluation des décisions précédentes',r.map(s=>s.Realisee))+'<small>Un élève peut avoir connu une amélioration puis une levée. Ces effectifs ne se cumulent pas. Les observations ne démontrent pas un lien causal.</small>'}
if(tab===5)html+=year55();desk.innerHTML=html;start43()}
async function refresh(){let n=++seq;try{let [f,p,i,m,r]=await Promise.all(['Signalements','Parametres','Echanges','Messages','Classes'].map(async k=>toRows(await grist.docApi.fetchTable(k))));if(n!==seq)return;signals=f;inbox55=i;threads55=m;registry55=r;params=p[0]||{};draw()}catch(e){desk.textContent='Lecture impossible · '+e.message}}
async function handle(ev){let b=ev.target.closest('[data-vig]');if(!b)return;let k=b.dataset.vig,v=b.dataset.val;
if(['go','meet','reload','profile','metric'].includes(k)&&!guard55())return;if(mask&&((k==='go'&&v==='2')||k==='meet')){alert('La saisie est nominative. Réactiver les noms avant de continuer.');return}if(k==='go'){tab=+v;filter='';owner=''}
if(k==='room')document.body.classList.toggle('room');
if(k==='print')return window.print();
if(k==='mask')mask=!mask;
if(k==='reload'){if(S.panel&&!confirm('Actualiser et abandonner les modifications non enregistrées ?'))return;S.sel=null;S.form=null;S.panel=null;return load()}
if(k==='metric'){filter=v;if(v==='3'){tab=3;filter='late';owner=''}}
if(k==='late')filter=filter==='late'?'':'late';
if(k==='owner44'){tab=3;owner=v;filter=''}
if(k==='profile'){person=+v;tab=4}
if(k==='meet'){if(!session55()||session55().Phase!=='En cours'){tab=2;draw();alert('Démarrez une séance avant la saisie.');return}if(S.panel&&!confirm('Changer de dossier et abandonner la saisie non enregistrée ?'))return;S.panel=null;tab=2;pick(+v)}
draw();window.scrollTo(0,0)}
nav.onclick=desk.onclick=handle;
desk.onchange=async e=>{let k=e.target.dataset.choose,v=e.target.value;if(!k)return;
if(k==='days44'){days44=+v;draw();return}if(k==='owner')owner=v;if(k==='minutes')minutes=+v;if(k==='person')person=+v;
if(k.startsWith('action')&&actStates.includes(v)){let id=+k.slice(6);if(confirm('Passer cette action à « '+v+' » ?')){try{e.target.disabled=true;let a=by(toRows(await grist.docApi.fetchTable('Actions')),id);if(!a.id||a.Statut!==by(S.actions,id).Statut)throw Error('Action modifiée entre-temps. Actualiser.');await grist.docApi.applyUserActions([['UpdateRecord','Actions',id,{Statut:v}]]);S.actions=toRows(await grist.docApi.fetchTable('Actions'))}catch(err){alert(err.message)}}}draw()};
window.vigRefresh=refresh;
refresh()
})();

async function showReport56(){
 const dialog=document.createElement('dialog');dialog.style.cssText='width:min(1150px,96vw);height:92vh;padding:14px;border:0;border-radius:12px;background:#eff4f7';
 dialog.setAttribute('aria-label','Restituer la séance');
 dialog.innerHTML='<button style="cursor:pointer;padding:9px 14px;border:0;background:#143657;color:white;border-radius:6px">Fermer et revenir</button><div></div>';
 dialog.firstChild.onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();document.body.appendChild(dialog);
 const scope=dialog.lastChild.attachShadow({mode:'open'});dialog.showModal();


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
  h+='<p><b>Présents :</b> '+(lst(c.Presents).map(pn).map(esc).map(esc).join(', ')||'—')+'</p><p><b>Excusés :</b> '+(lst(c.Excuses).map(pn).map(esc).map(esc).join(', ')||'—')+'</p>';
  h+='<h2>Situation des élèves examinés ('+rows.length+')</h2><table><tr><th>Élève</th><th>Classe</th><th>Statut</th><th>Motifs</th><th>Bilan</th><th>Objectif et action décidée</th><th>Responsable</th><th>Réexamen</th>'+(S.conf?'<th>Observations</th>':'')+'</tr>';
  rows.forEach(function(r){var s=r.s;h+='<tr><td>'+esc(en(r.e))+'</td><td>'+esc(r.e?(r.e.Classe_norm||r.e.Classe):'')+'</td><td>'+esc(s.Statut)+'</td><td>'+esc(s.Motifs)+'</td><td>'+esc(s.Bilan)+'</td><td>'+(s.Objectif?'<i>'+esc(s.Objectif)+'</i><br>':'')+esc(s.Action)+'</td><td>'+esc(pn(s.Responsable))+'</td><td>'+esc(dfr(s.Reexamen))+'</td>'+(S.conf?'<td>'+esc(s.Observations)+'</td>':'')+'</tr>';});
  h+='</table>';
  var ac=S.acts.filter(function(a){return a.Cellule===c.id;});
  h+='<h2>Actions décidées ('+ac.length+')</h2>';
  if(ac.length){h+='<table><tr><th>Action</th><th>Élève</th><th>Responsable</th><th>Échéance</th><th>Statut</th></tr>';ac.forEach(function(a){h+='<tr><td>'+esc(a.Description)+'</td><td>'+esc(en(by(S.eleves,a.Eleve)))+'</td><td>'+esc(pn(a.Responsable))+'</td><td>'+esc(dfr(a.Echeance))+'</td><td>'+esc(a.Statut)+'</td></tr>';});h+='</table>';}else{h+='<p class="mut">Aucune action enregistrée.</p>';}
  h+='<p class="conf">Document confidentiel, destiné aux membres de la cellule de veille. Ne pas diffuser en dehors de l’établissement.</p>';
  return h;
}


(function(pp){const $=id=>scope.getElementById(id), names=['Synthèse de direction','Relevé de décisions','Feuille de route','Compte rendu complet'];let m=0,who=0,include=false,drafts={},dirty={},msg='',busy=false;scope.innerHTML='<main id="root56">Chargement des séances…</main>';const root=$('root56'),style=document.createElement('style');scope.append(style);const skin=`*{box-sizing:border-box}body{margin:0;background:#eff4f7;color:#173353;font:14px/1.48 system-ui,sans-serif}main{max-width:1180px;margin:auto;padding:18px}nav,section{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin-bottom:12px}button,select,nav a,textarea{font:inherit;color:#173353;background:white;border:1px solid #b9ccd7;padding:8px 11px;border-radius:7px;text-decoration:none}button,nav a{cursor:pointer;font-weight:600}button:hover,nav a:hover{border-color:#087768}button.on{color:white;background:#143657}button.go{background:#086f65;color:white}article,details{background:white;border-radius:12px;padding:24px;margin:12px 0;overflow:auto}details{padding:14px}summary{cursor:pointer;font-weight:bold}textarea{width:100%;margin:12px 0}article{border-top:5px solid #08786d}h1{font-size:25px;line-height:1.2;margin:7px 0 15px}h2{font-size:17px;margin:22px 0 6px;break-after:avoid}small{color:#086a62;font-weight:750;font-size:12px;letter-spacing:1px}p{margin:6px 0}footer{margin-top:24px;border-top:1px solid #becdd6;color:#53687d;font-size:12px;padding-top:9px}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:16px 0}.stats div{padding:10px;background:#eef7f6;border-radius:7px}.stats b{font-size:26px;display:block;color:#07695e}.line{display:grid;grid-template-columns:40% auto 38px;align-items:center;gap:10px;padding:3px 0}.line i{background:#118375;height:8px;border-radius:4px}.line b{text-align:right}table{width:100%;border-collapse:collapse;font-size:13px}td,th{padding:8px;text-align:left;border-bottom:1px solid #ccd9e2;vertical-align:top;overflow-wrap:anywhere}th{background:#e8eff5}tr{break-inside:avoid}li{margin:4px 0}ul{padding-left:20px;margin-top:5px}@media screen and (max-width:640px){.stats{grid-template-columns:1fr 1fr}main,article{padding:10px}table{min-width:610px}}@media print{body,main,article{background:white;margin:0;padding:0;overflow:visible;max-width:none;border-radius:0}main>*:not(article){display:none}article{padding-top:12px}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}td,th{font-size:9pt;padding:5px}thead{display:table-header-group}}`;const table=(heads,rows)=>'<table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';const lifted=s=>s.Statut==='Levée de veille',next=s=>!s?'À préciser':lifted(s)?'Veille levée':dfr(s.Reexamen)||'Prochaine séance',student=id=>by(S.eleves,id)||{},label=id=>en(student(id))||'Identité à vérifier',cl=id=>student(id).Classe_norm||student(id).Classe||'',opts=(a,id,f)=>a.map(x=>`<option value="${x.id}" ${x.id===id?'selected':''}>${esc(f(x))}</option>`).join('');function draw(){const c=by(S.cells,S.cid);if(!c){root.textContent='Aucune séance clôturée accessible.';return}const id=c.id,date=dfr(c.Date),rows=S.suivis.filter(s=>s.Cellule===id).sort((a,b)=>(cl(a.Eleve)+label(a.Eleve)).localeCompare(cl(b.Eleve)+label(b.Eleve),'fr')),live=rows.filter(s=>!lifted(s)),acts=S.acts.filter(a=>a.Cellule===id),open=acts.filter(a=>!['Réalisée','Abandonnée'].includes(a.Statut)).sort((a,b)=>(a.Echeance||Infinity)-(b.Echeance||Infinity)),people=S.pers.filter(p=>open.some(a=>a.Responsable===p.id)).sort((a,b)=>a.Nom.localeCompare(b.Nom,'fr')),mine=open.filter(a=>who&&a.Responsable===who),road=mine.map(a=>{let s=by(rows,a.Suivi);return [label(a.Eleve)+' · '+cl(a.Eleve),a.Description||'Action à préciser',dfr(a.Echeance)||'À fixer',next(s&&s.Eleve===a.Eleve?s:null)]});let html='',extra='',controls='',heading='Cellule de veille n° '+c.Numero+' · '+date;style.textContent=skin+'@page{size:A4 '+(m===3?'landscape':'portrait')+';margin:14mm}';if(m===0){let reports;try{reports=JSON.parse(c.Cloture).reports.length}catch{}const auto=live.filter(s=>!s.Reexamen).length,missing=open.filter(a=>!a.Responsable).length,late=open.filter(a=>a.En_retard).length,undated=open.filter(a=>!a.Echeance).length,done=acts.filter(a=>a.Statut==='Réalisée').length,invalid=rows.filter(s=>lifted(s)&&s.Reexamen).length,stats=[[rows.length,'Situations examinées'],[live.length,'Veilles maintenues'],[rows.length-live.length,'Veilles levées'],[open.length,'Actions ouvertes']],statuses=['À suivre','Suivi en cours','Amélioration','Levée de veille'],counts=statuses.map(k=>[k,rows.filter(s=>s.Statut===k).length]);if(rows.some(s=>!statuses.includes(s.Statut)))counts.push(['Autres ou sans statut',rows.filter(s=>!statuses.includes(s.Statut)).length]);html=`<div class="stats">${stats.map(([n,k])=>`<div><b>${n}</b>${k}</div>`).join('')}</div><h2>Décisions de la séance</h2>${counts.map(([k,n])=>`<div class="line"><span>${k}</span><i style="width:${100*n/(rows.length||1)}%"></i><b>${n}</b></div>`).join('')}<p>Reports à la clôture · ${reports??'non renseignés'}</p><h2>Avancement des actions au ${new Date().toLocaleDateString('fr-FR')}</h2><p>Actions décidées · ${acts.length} &nbsp; | &nbsp; Réalisées · ${done} &nbsp; | &nbsp; Abandonnées · ${acts.length-open.length-done}</p><p>En retard selon Grist · ${late} &nbsp; | &nbsp; Sans responsable · ${missing} &nbsp; | &nbsp; Sans échéance · ${undated}</p><h2>À préparer pour la prochaine séance</h2><ul>`+[auto&&`Reprendre les situations sans date de réexamen (${auto}).`,live.length-auto&&`Vérifier le calendrier des réexamens déjà datés (${live.length-auto}).`,late&&`Relancer les actions en retard (${late}).`,(missing||undated)&&'Compléter les responsables ou les échéances manquants.',open.some(a=>a.Statut==='Partiellement')&&`Vérifier ce qui reste à faire pour les actions partiellement réalisées (${open.filter(a=>a.Statut==='Partiellement').length}).`,invalid&&`Vérifier les dates de réexamen conservées après une levée de veille (${invalid}).`].filter(Boolean).map(x=>'<li>'+x+'</li>').join('')+'</ul>';if(include&&c.Conclusion)html+='<div data-note><h2>Conclusion de la cellule de veille</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(c.Conclusion)+'</p></div>';extra=`<details ${msg||dirty[id]?'open':''}><summary>Conclusion de la cellule de veille · facultative</summary><textarea id="note" maxlength="350" rows="3" placeholder="350 caractères maximum, sans donnée nominative">${esc(drafts[id]??c.Conclusion)}</textarea><section><button id="save">Enregistrer</button>${c.Conclusion&&!dirty[id]?`<label><input id="add" type="checkbox" ${include?'checked':''}> J’ai vérifié l’anonymat de la conclusion enregistrée. L’inclure dans la synthèse.</label>`:''}<span id="status">${esc(msg)}</span></section></details>`}if(m===1)html=table(['Élève','Classe','Décision synthétique','Responsable','Réexamen'],rows.map(s=>[label(s.Eleve),cl(s.Eleve),s.Action||s.Statut||'À compléter',pn(s.Responsable)||'Non indiqué',next(s)]));if(m===2){controls=`<select id="owner" aria-label="Responsable"><option value="0">Choisir un responsable</option>${opts(people,who,x=>x.Nom)}</select>`+(road.length?'<button id="mail">Brouillon .eml</button><span>Destinataire à compléter avant envoi</span>':'');html=road.length?'<h2>'+esc(pn(who))+' · '+road.length+' action'+(road.length>1?'s':'')+' en cours</h2>'+table(['Élève · classe','Action','Échéance','Prochain point'],road):people.length?'Sélectionnez un responsable pour afficher ses actions ouvertes.':'Aucune action ouverte attribuée.'}if(m===3){controls=`<label><input type="checkbox" id="conf" ${S.conf?'checked':''}> Inclure les notes confidentielles</label>`;html=body()}root.innerHTML=`<section><strong>VIGIE 5.6.0</strong><select id="meeting" aria-label="Séance">${opts(S.cells,id,x=>'Cellule de veille n° '+x.Numero+' · '+dfr(x.Date))}</select><button id="refresh">Actualiser</button></section><nav>${names.map((n,i)=>`<button id="m${i}" class="${m===i?'on':''}">${n}</button>`).join('')}<button id="openPP">Communiquer avec les PP</button></nav><section>${controls}${m!==2||road.length?'<button class="go" id="print">Imprimer / PDF</button>':''}</section>${extra}<article>${m===3?'':`<small>VIGIE &nbsp; / &nbsp; ${esc(heading)}</small><h1>${names[m]}</h1>`}${html}<footer>${m?'Confidentiel · Réservé aux destinataires habilités':'Direction · Synthèse non nominative'} &nbsp; · &nbsp; ${esc(heading)}</footer></article>`;const on=(k,f,event='onclick')=>{if($(k))$(k)[event]=f};names.forEach((n,i)=>on('m'+i,()=>{m=i;reset()}));function reset(){who=0;S.conf=include=false;msg='';draw()}on('meeting',e=>{S.cid=+e.target.value;reset()},'onchange');on('owner',e=>{who=+e.target.value;draw()},'onchange');on('conf',e=>{S.conf=e.target.checked;draw()},'onchange');on('add',e=>{include=e.target.checked;msg='Conclusion enregistrée';draw()},'onchange');on('note',e=>{drafts[id]=e.target.value;dirty[id]=true;$('status').textContent='Modifications non enregistrées';if($('add')){$('add').disabled=true;$('add').checked=false;include=false;root.querySelector('[data-note]')?.remove()}},'oninput');on('save',async()=>{if(busy)return;busy=true;$('note').disabled=true;const v=$('note').value.trim();try{const current=by(toRows(await grist.docApi.fetchTable('Cellules')),id);if(!current||(current.Conclusion||'')!==(c.Conclusion||''))throw Error();await grist.docApi.applyUserActions([['UpdateRecord','Cellules',id,{Conclusion:v}]]);c.Conclusion=v;include=false;delete drafts[id];dirty[id]=false;msg='Conclusion enregistrée'}catch{msg='Échec de l’enregistrement. Actualisez et vérifiez les droits et la conclusion.'}finally{busy=false;draw()}});on('openPP',showPP56);on('refresh',load);on('print',()=>{let w=window.open('','_blank');if(!w)return alert('Autorisez les fenêtres d’impression pour ce document.');w.document.write('<!doctype html><meta charset="utf-8"><title>VIGIE · '+names[m]+'</title><style>'+style.textContent+'</style>'+root.querySelector('article').outerHTML);w.document.close();w.focus();setTimeout(()=>w.print(),300)});on('mail',()=>{const text='Bonjour,\r\n\r\nVoici vos actions ouvertes pour la cellule de veille du '+date+'.\r\n\r\n'+road.map(r=>r[0]+' — '+r[1]+'\r\nÉchéance : '+r[2]+' · Prochain point : '+r[3]).join('\r\n\r\n')+'\r\n\r\nMerci de signaler leur avancement avant le prochain point.\r\nDiffusion confidentielle.';const eml='X-Unsent: 1\r\nSubject: Cellule de veille du '+date+' - Actions en cours\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n'+btoa(unescape(encodeURIComponent(text))).match(/.{1,76}/g).join('\r\n')+'\r\n';let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([eml],{type:'message/rfc822'}));a.download='VIGIE-actions-'+id+'-'+who+'.eml';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})}async function load(){try{const a=await Promise.all(['Cellules','Eleves','Suivis','Personnels','Actions'].map(n=>grist.docApi.fetchTable(n)));[S.cells,S.eleves,S.suivis,S.pers,S.acts]=a.map(toRows);S.cells=S.cells.filter(c=>c.Numero&&['Clôturée','Historique'].includes(c.Phase)).sort((a,b)=>b.Date-a.Date);if(!by(S.cells,S.cid))S.cid=S.cells[0]?.id;who=0;include=S.conf=false;msg='';draw()}catch(e){root.textContent='Restitution indisponible. Vérifiez vos accès et rechargez la page. '+e.message}}load()})();
function showPP56(){dialog.close();document.querySelector('[data-open-pp]')?.click()}
}
