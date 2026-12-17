const mode='team',demo=false,$=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const today=()=>Date.parse(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'}))/1000;
const date=t=>t?new Date(t*1000).toLocaleDateString('fr-FR',{timeZone:'UTC'}):'À fixer';
const iso=t=>t?new Date(t*1000).toISOString().slice(0,10):'';
const fetch5=async name=>{const t=await grist.docApi.fetchTable(name);return t.id.map((id,i)=>Object.fromEntries(Object.keys(t).map(k=>[k,t[k][i]])))};
const options=(rows,label,current)=>'<option value="">Choisir…</option>'+rows.map(r=>'<option value="'+r.id+'" '+(r.id===current?'selected':'')+'>'+esc(label(r))+'</option>').join('');

const key=v=>String(v||'').trim().toUpperCase().replace(/[\s.-]/g,'').replace(/^([3-6])(?:ÈME|EME|E|°|ᵉ)(?=[A-Z0-9])/,'$1');
let classList55=[];
function configure55(rows){
 const sel=$('classe'),mail=$('mail');if(!sel||!mail)return;
 sel.innerHTML+=[...new Set(classList55)].sort().map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('');
 mail.autocomplete='email';
 if(!classList55.length){$('msg').textContent='Aucune classe disponible. La direction doit ajouter les codes des classes dans Accueil. Vos échanges restent accessibles.';$('depot').querySelector('button').disabled=true}
 mail.title='Utilisez exactement l’adresse professionnelle du compte Grist invité.';
 mail.onblur=()=>{mail.value=mail.value.trim()};
}
function timeline55(x){
 const last=(threads.get(x.id)||[]).at(-1);
 return '<p style="font-size:14px;color:#245665">Dépôt · '+date(x.Date_depot)+'<br>'+esc(x.Parcours||x.Etat||'En attente de rattachement')+(last?'<br>Dernier message · '+esc(last.Origine)+' · '+date(last.Horodatage):'')+'</p>'
}

function stage55(row,step){
 const entry=date(today())+' · '+step;
 return {Etat:step,Parcours:[row.Parcours||row.Etat,entry].filter(Boolean).join(' → ')}
}
const text=id=>String($(id).value||'').trim();
let busy=false,version=0,dirty=false;
function lockDraft(form){
 if(busy||dirty)return;
 dirty=true;
 document.querySelectorAll('form').forEach(other=>{
  if(other!==form)other.querySelectorAll('input,textarea,button,select').forEach(x=>x.disabled=true)
 });
 const cancel=document.createElement('button');cancel.type='button';cancel.className='secondary';cancel.textContent='Annuler cette saisie';
 cancel.onclick=async()=>{if(!busy&&confirm('Abandonner la saisie en cours ?')){dirty=false;$('msg').textContent='';await load5()}};
 form.appendChild(cancel);
 if(mode!=='teacher')$('msg').textContent='Une saisie est en cours. Enregistrez-la ou annulez-la pour ouvrir un autre dossier.'
}

$('demo').hidden=!demo;
$('title').textContent=mode==='teacher'?'Mes échanges avec la cellule':'Cellule de veille · GPDS';
grist.ready({requiredAccess:'full'});
let threads=new Map();
function transcript(x){
 const list=threads.get(x.id)||[];
 const messages=list.map(m=>'<li class="'+(m.Origine==='Cellule'?'team':'author')+'"><strong>'+esc(m.Origine)+'</strong> <small>'+esc(new Date(m.Horodatage*1000).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Paris'}))+'</small><p>'+esc(m.Texte)+'</p></li>').join('');
 return '<h3>Fil de discussion · '+list.length+'</h3>'+(messages?'<ol>'+messages+'</ol>':'<small>Aucune réponse pour le moment.</small>')+'<details><summary>'+(mode==='teacher'?'Donner des nouvelles':'Répondre ou demander une précision')+'</summary><form data-reply="'+x.id+'"><label>'+(mode==='teacher'?'Bilan pédagogique destiné à la cellule':'Retour visible par '+esc(x.Email))+'<textarea id="a'+x.id+'" rows="4" required maxlength="1200"></textarea></label><label><input required type="checkbox"> J’ai relu le message et vérifié la demande concernée.</label><button>Ajouter au fil dans Grist</button></form></details>'
}
function card(x){return timeline55(x)+'<small>Demande n° '+x.id+' · '+date(x.Date_depot)+'</small><h2>'+esc(x.Eleve)+' · '+esc(x.Classe)+'</h2><p>'+esc(x.Message)+'</p><strong>'+esc(x.Etat||'Reçu')+'</strong>'+(x.Retour?'<p>Retour pédagogique<br>'+esc(x.Retour)+'</p>':'')}
function teacher(rows){
 return '<section><h2>Signaler une difficulté ou donner des nouvelles</h2>Utilisez l’adresse de votre compte Grist. Décrivez des faits observés en classe et les aides déjà essayées. Écartez les détails médicaux, familiaux ou sociaux.<form id="depot"><label>Adresse professionnelle<input required type="email" id="mail" maxlength="160" autocomplete="off"></label><div class="grid"><label>Classe<input required id="classe" maxlength="16" placeholder="6A"></label><label>Nom et prénom de l’élève<input required id="eleve" maxlength="120"></label></div><label>Observation ou bilan de la mesure<textarea required rows="4" maxlength="1200" id="message"></textarea></label><small>Pour compléter une demande, utilisez « Donner des nouvelles » sous celle-ci. Après dépôt, le message reste dans Grist et vous ne pouvez plus le modifier.</small><button>Déposer dans Grist</button></form></section><h2>Échanges accessibles · '+rows.length+'</h2>'+(rows.map(x=>'<article>'+card(x)+transcript(x)+'</article>').join('')||'<p>Aucun échange à afficher.</p>')
}
function team(rows,cases,pupils,staff){
 const attached=new Map(cases.map(c=>[c.Echange,c]));
 const backlog=rows.filter(x=>!attached.has(x.id)).length;
 const late=cases.filter(c=>c.Etape!=='Terminé'&&c.Echeance&&c.Echeance<today()).length;
 const order=x=>{const c=attached.get(x.id);return !c?0:c.Etape==='Terminé'?3:c.Echeance&&c.Echeance<today()?1:2};
 return '<section><h2>'+backlog+' à rattacher · '+late+' en retard</h2>Groupe de prévention du décrochage scolaire. Rattachez la demande au bon élève, désignez un référent et programmez le prochain point. Seul le texte du retour et l’état de la demande accompagnent le message initial côté enseignant.</section>'+rows.slice().sort((a,b)=>order(a)-order(b)).map(x=>{
  const c=attached.get(x.id),i=x.id;
  const missing=c&&!c.Echeance&&c.Etape!=='Terminé';
  const matches=pupils.filter(e=>key(e.Classe)===key(x.Classe));
  return '<article>'+card(x)+(missing?'<aside>Prochain point à fixer</aside>':'')+'<small>'+esc(x.Email)+'</small>'+(c&&c.Echeance&&c.Echeance<today()&&c.Etape!=='Terminé'?'<aside>Échéance dépassée · '+date(c.Echeance)+'</aside>':'')+'<details><summary>'+(c?'Suivi interne · '+esc(c.Etape)+(c.Etape==='Terminé'?'':' · '+date(c.Echeance)):'Vérifier et rattacher')+'</summary><form data-case="'+i+'">'+(c?'<p>'+esc(pupils.find(p=>p.id===c.Eleve)?.Identite||'Dossier '+c.Eleve)+'</p>':'<label>Élève de la classe indiquée<select required id="p'+i+'">'+options(matches,p=>p.Identite||p.Nom2+' '+p.Prenom2)+'</select></label>'+(matches.length?'':'<p>Aucune correspondance. Vérifiez la classe avant tout rattachement.</p>'))+'<div class="grid"><label>Référent<select required id="r'+i+'">'+options(staff.filter(p=>p.Actif!==false&&p.Actif!==0),p=>p.Nom,c?.Referent)+'</select></label><label>Prochain point<input type="date" id="d'+i+'" '+(c?.Etape==='Terminé'?'disabled':'required')+' value="'+iso(c?.Echeance)+'"></label></div><label>Note interne · cellule et direction uniquement<textarea rows="3" maxlength="1600" id="n'+i+'">'+esc(c?.Note)+'</textarea></label>'+(c?'<label><input type="checkbox" id="end'+i+'" '+(c.Etape==='Terminé'?'checked':'')+'> Suivi GPDS terminé</label>':'<small>La première validation crée également une ligne dans Signalements pour préparer la Cellule de veille.</small>')+'<button>Enregistrer le suivi interne</button></form></details>'+transcript(x)+'</article>'
 }).join('')+(!rows.length?'<p>Aucune demande pour le moment.</p>':'')
}
async function load5(){
 const seq=++version;
 try{
  const [rows,messages,cases=[],pupils=[],staff=[],classes=[]]=await Promise.all((mode==='teacher'?['Echanges','Messages']:['Echanges','Messages','GPDS','Eleves','Personnels']).map(fetch5));
  if(mode==='teacher')classList55=(await fetch5('Classes')).map(r=>key(r.Classe)).filter(Boolean);
  if(seq!==version||dirty)return;
  threads=new Map();
  const index=new Map(rows.map(r=>[r.id,r]));
  for(const m of messages.sort((a,b)=>(a.Horodatage||0)-(b.Horodatage||0)||a.id-b.id)){
   const r=index.get(m.Demande);
   if(!r||!r.Email||r.Email!==m.Email)continue;
   if(!threads.has(r.id))threads.set(r.id,[]);
   threads.get(r.id).push(m)
  }
  rows.sort((a,b)=>(threads.get(b.id)?.at(-1)?.Horodatage||b.Date_depot)-(threads.get(a.id)?.at(-1)?.Horodatage||a.Date_depot));
  $('body').innerHTML=mode==='teacher'?teacher(rows):team(rows,cases,pupils,staff);
  if(mode==='teacher')configure55(rows);
  $('body').oninput=ev=>{const f=ev.target.closest('form');if(f)lockDraft(f)};
  $('body').onchange=ev=>{
   $('body').oninput(ev);
   if(ev.target.id?.startsWith('end')){
    const input=$('d'+ev.target.id.slice(3));
    input.disabled=ev.target.checked;input.required=!ev.target.checked
   }
  };
  $('body').onsubmit=async ev=>{
   ev.preventDefault();if(busy)return;
   const f=ev.target,i=Number(f.dataset.case||f.dataset.reply),button=f.querySelector('button');
   busy=true;button.disabled=true;
   const pending=Array.from(f.querySelectorAll('input,textarea,select')).filter(el=>!el.disabled);pending.forEach(el=>el.disabled=true);
   try{
    let ops=[],claim=null,edit=null;
    if(f.id==='depot'){
     if(!classList55.includes(key(text('classe'))))throw Error('class55');
     const x={Etat:'',Retour:'',Email:text('mail'),Classe:text('classe'),Eleve:text('eleve'),Message:text('message'),Date_depot:today()};
     if(!x.Classe||!x.Eleve||!x.Message||!x.Email)throw Error('missing');
     if(!confirm('Déposer cette demande pour '+x.Eleve+' en '+x.Classe+' dans Grist ?'))return;
     ops=[['AddRecord','Echanges',null,x]]
    }else{
     const x=rows.find(r=>r.id===i),old=cases.find(r=>r.Echange===i);
     const fresh=await fetch5('Echanges');
     if(!x||JSON.stringify(fresh.find(r=>r.id===i))!==JSON.stringify(x))throw Error('stale');
     if(f.dataset.reply){
      const Texte=text('a'+i);if(!Texte||!x.Email)throw Error('missing');
      const target=mode==='teacher'?'la cellule':x.Email;
      if(!confirm('Ajouter ce message à la demande n° '+i+' pour '+target+' ?'))return;
      ops=[['AddRecord','Messages',null,{Demande:i,Email:x.Email,Texte,Origine:mode==='teacher'?'Enseignant':'Cellule',Horodatage:Math.floor(Date.now()/1000)}]]
     }else{
      const [casesNow,pupilsNow,staffNow,signalsNow]=await Promise.all(['GPDS','Eleves','Personnels','Signalements'].map(fetch5));
      const all=casesNow.filter(r=>r.Echange===i);
      if(all.length>1||JSON.stringify(all[0])!==JSON.stringify(old))throw Error('stale');
      const ended=!!$('end'+i)?.checked;
      const data={Referent:+text('r'+i),Echeance:ended?null:Date.parse(text('d'+i))/1000,Note:text('n'+i),Etape:ended?'Terminé':'En suivi'};
      if((!ended&&!data.Echeance)||!data.Referent)throw Error('missing');
      const staffMember=staffNow.find(p=>p.id===data.Referent);
      if(!staffMember||staffMember.Actif===false||staffMember.Actif===0||staffMember.Nom!==staff.find(p=>p.id===data.Referent)?.Nom)throw Error('staff');
      const targetId=old?.Eleve||+text('p'+i),p=pupilsNow.find(r=>r.id===targetId),initial=pupils.find(r=>r.id===targetId);
      if(!initial||!p||['Classe','Nom2','Prenom2'].some(k=>p[k]!==initial[k]))throw Error('pupil');
      const prior=signalsNow.filter(r=>r.Demande_Vigie===i);
      if(prior.length>1||prior.some(r=>r.Eleve!==targetId)||(!old&&prior.length))throw Error('link');
      if(old){
       const expected=Object.fromEntries(['id','Echange','Eleve','Note','Referent','Echeance','Etape'].map(k=>[k,old[k]]));
       ops.push(['AddOrUpdateRecord','GPDS',expected,data,{add:false,on_many:'none'}]);
       edit={data,old,x}
      }else{
       if(!key(p.Classe)||key(p.Classe)!==key(x.Classe))throw Error('pupil');
       if(!confirm('Confirmer le rattachement de '+x.Eleve+' à '+(p.Identite||p.Nom2+' '+p.Prenom2)+' en '+p.Classe+' ?'))return;
       claim={...data,Eleve:p.id};
       const once={update:false,on_many:'none'};
       ops.push(['AddOrUpdateRecord','GPDS',{Echange:i},claim,once],
        ['AddOrUpdateRecord','Signalements',{Demande_Vigie:i},{Eleve:p.id,Date_signalement:x.Date_depot,Description:'Demande enseignant n° '+i+' · '+x.Message,Statut:'Nouveau'},once])
      }
      if(!old)ops.push(['AddOrUpdateRecord','Echanges',{id:i,Etat:''},stage55(x,data.Etape),{add:false,on_many:'none'}])
     }
    }
    const outcome=await grist.docApi.applyUserActions(ops);
    if(edit){
     const now=(await fetch5('GPDS')).filter(r=>r.Echange===i);
     if(now.length!==1||now[0].id!==edit.old.id||outcome?.retValues?.[0]?.action==='NONE'||Object.keys(edit.data).some(k=>now[0][k]!==edit.data[k]))throw Error('stale');
     if(edit.data.Etape!==edit.x.Etat){
      try{
       const published=await grist.docApi.applyUserActions([['AddOrUpdateRecord','Echanges',{id:i,Etat:edit.x.Etat},stage55(edit.x,edit.data.Etape),{add:false,on_many:'none'}]]);
       if(published?.retValues?.[0]?.action==='NONE'||(await fetch5('Echanges')).find(r=>r.id===i)?.Etat!==edit.data.Etape)throw Error('sync')
      }catch{throw Error('sync')}
     }
    }
    if(claim){
     const linked=(await fetch5('GPDS')).filter(r=>r.Echange===i);
     const signals=(await fetch5('Signalements')).filter(r=>r.Demande_Vigie===i);
     if(signals.length!==1||signals[0].Eleve!==claim.Eleve)throw Error('link');
     if((await fetch5('Echanges')).find(r=>r.id===i)?.Etat!==claim.Etape)throw Error('sync');
     if(linked.length!==1||outcome?.retValues?.[0]?.action==='NONE'||Object.keys(claim).some(k=>linked[0][k]!==claim[k]))throw Error('stale')
    }
    dirty=false;$('body').innerHTML='Enregistrement effectué. Actualisation…';$('msg').textContent='Enregistré dans Grist. Aucun courriel envoyé.';await load5()
   }catch(e){$('msg').textContent=e.message==='class55'?'Classe indisponible. Demandez à la direction de synchroniser les classes.':e.message==='staff'?'Le référent a changé ou n’est plus actif. Vérifiez la liste des personnels.':e.message==='pupil'?'L’identité ou la classe a changé. Vérifiez le dossier de l’élève avant de reprendre.':e.message==='link'?'Rattachement incohérent. Vérifiez les lignes de Signalements et du GPDS avant de poursuivre.':e.message==='sync'?'Suivi interne enregistré. Statut enseignant à vérifier. Actualisez le dossier puis enregistrez à nouveau le suivi si nécessaire.':e.message==='stale'?'Un autre enregistrement a été détecté. Conservez votre texte, puis rechargez pour vérifier le dossier avant de poursuivre.':e.message==='missing'?'Complétez les champs et vérifiez la classe.':'Enregistrement impossible. Vérifiez votre adresse, votre habilitation et la connexion.'}
   finally{pending.forEach(el=>el.disabled=false);busy=false;button.disabled=false;$('msg').scrollIntoView?.()}
  }
 }catch(e){if(seq===version&&dirty)$('msg').textContent='Actualisation impossible. Votre saisie reste affichée.';else if(seq===version)$('body').textContent='Espace indisponible. Vérifiez votre accès avec la direction.'}
}
$('refresh').onclick=()=>{if(dirty||busy){$('msg').textContent='Terminez ou annulez la saisie avant d’actualiser.';return}$('msg').textContent='';load5()};
grist.onRecords(()=>{if(!busy&&!dirty)load5()});load5()
