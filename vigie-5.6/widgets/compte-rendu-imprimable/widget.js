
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


(function(pp){const $=id=>document.getElementById(id), names=['Synthèse de direction','Relevé de décisions','Feuille de route','Compte rendu complet'];let m=0,who=0,include=false,drafts={},dirty={},msg='',busy=false;document.body.innerHTML='<main id="root56">Chargement des séances…</main>';const root=$('root56'),style=document.createElement('style');document.head.append(style);const skin=`*{box-sizing:border-box}body{margin:0;background:#eff4f7;color:#173353;font:14px/1.48 system-ui,sans-serif}main{max-width:1180px;margin:auto;padding:18px}nav,section{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin-bottom:12px}button,select,nav a,textarea{font:inherit;color:#173353;background:white;border:1px solid #b9ccd7;padding:8px 11px;border-radius:7px;text-decoration:none}button,nav a{cursor:pointer;font-weight:600}button:hover,nav a:hover{border-color:#087768}button.on{color:white;background:#143657}button.go{background:#086f65;color:white}article,details{background:white;border-radius:12px;padding:24px;margin:12px 0;overflow:auto}details{padding:14px}summary{cursor:pointer;font-weight:bold}textarea{width:100%;margin:12px 0}article{border-top:5px solid #08786d}h1{font-size:25px;line-height:1.2;margin:7px 0 15px}h2{font-size:17px;margin:22px 0 6px;break-after:avoid}small{color:#086a62;font-weight:750;font-size:12px;letter-spacing:1px}p{margin:6px 0}footer{margin-top:24px;border-top:1px solid #becdd6;color:#53687d;font-size:12px;padding-top:9px}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:16px 0}.stats div{padding:10px;background:#eef7f6;border-radius:7px}.stats b{font-size:26px;display:block;color:#07695e}.line{display:grid;grid-template-columns:40% auto 38px;align-items:center;gap:10px;padding:3px 0}.line i{background:#118375;height:8px;border-radius:4px}.line b{text-align:right}table{width:100%;border-collapse:collapse;font-size:13px}td,th{padding:8px;text-align:left;border-bottom:1px solid #ccd9e2;vertical-align:top;overflow-wrap:anywhere}th{background:#e8eff5}tr{break-inside:avoid}li{margin:4px 0}ul{padding-left:20px;margin-top:5px}@media screen and (max-width:640px){.stats{grid-template-columns:1fr 1fr}main,article{padding:10px}table{min-width:610px}}@media print{body,main,article{background:white;margin:0;padding:0;overflow:visible;max-width:none;border-radius:0}main>*:not(article){display:none}article{padding-top:12px}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}td,th{font-size:9pt;padding:5px}thead{display:table-header-group}}`;const table=(heads,rows)=>'<table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';const lifted=s=>s.Statut==='Levée de veille',next=s=>!s?'À préciser':lifted(s)?'Veille levée':dfr(s.Reexamen)||'Prochaine séance',student=id=>by(S.eleves,id)||{},label=id=>en(student(id))||'Identité à vérifier',cl=id=>student(id).Classe_norm||student(id).Classe||'',opts=(a,id,f)=>a.map(x=>`<option value="${x.id}" ${x.id===id?'selected':''}>${esc(f(x))}</option>`).join('');function draw(){const c=by(S.cells,S.cid);if(!c){root.textContent='Aucune séance clôturée accessible.';return}const id=c.id,date=dfr(c.Date),rows=S.suivis.filter(s=>s.Cellule===id).sort((a,b)=>(cl(a.Eleve)+label(a.Eleve)).localeCompare(cl(b.Eleve)+label(b.Eleve),'fr')),live=rows.filter(s=>!lifted(s)),acts=S.acts.filter(a=>a.Cellule===id),open=acts.filter(a=>!['Réalisée','Abandonnée'].includes(a.Statut)).sort((a,b)=>(a.Echeance||Infinity)-(b.Echeance||Infinity)),people=S.pers.filter(p=>open.some(a=>a.Responsable===p.id)).sort((a,b)=>a.Nom.localeCompare(b.Nom,'fr')),mine=open.filter(a=>who&&a.Responsable===who),road=mine.map(a=>{let s=by(rows,a.Suivi);return [label(a.Eleve)+' · '+cl(a.Eleve),a.Description||'Action à préciser',dfr(a.Echeance)||'À fixer',next(s&&s.Eleve===a.Eleve?s:null)]});let html='',extra='',controls='',heading='Cellule de veille n° '+c.Numero+' · '+date;style.textContent=skin+'@page{size:A4 '+(m===3?'landscape':'portrait')+';margin:14mm}';if(m===0){let reports;try{reports=JSON.parse(c.Cloture).reports.length}catch{}const auto=live.filter(s=>!s.Reexamen).length,missing=open.filter(a=>!a.Responsable).length,late=open.filter(a=>a.En_retard).length,undated=open.filter(a=>!a.Echeance).length,done=acts.filter(a=>a.Statut==='Réalisée').length,invalid=rows.filter(s=>lifted(s)&&s.Reexamen).length,stats=[[rows.length,'Situations examinées'],[live.length,'Veilles maintenues'],[rows.length-live.length,'Veilles levées'],[open.length,'Actions ouvertes']],statuses=['À suivre','Suivi en cours','Amélioration','Levée de veille'],counts=statuses.map(k=>[k,rows.filter(s=>s.Statut===k).length]);if(rows.some(s=>!statuses.includes(s.Statut)))counts.push(['Autres ou sans statut',rows.filter(s=>!statuses.includes(s.Statut)).length]);html=`<div class="stats">${stats.map(([n,k])=>`<div><b>${n}</b>${k}</div>`).join('')}</div><h2>Décisions de la séance</h2>${counts.map(([k,n])=>`<div class="line"><span>${k}</span><i style="width:${100*n/(rows.length||1)}%"></i><b>${n}</b></div>`).join('')}<p>Reports à la clôture · ${reports??'non renseignés'}</p><h2>Avancement des actions au ${new Date().toLocaleDateString('fr-FR')}</h2><p>Actions décidées · ${acts.length} &nbsp; | &nbsp; Réalisées · ${done} &nbsp; | &nbsp; Abandonnées · ${acts.length-open.length-done}</p><p>En retard selon Grist · ${late} &nbsp; | &nbsp; Sans responsable · ${missing} &nbsp; | &nbsp; Sans échéance · ${undated}</p><h2>À préparer pour la prochaine séance</h2><ul>`+[auto&&`Reprendre les situations sans date de réexamen (${auto}).`,live.length-auto&&`Vérifier le calendrier des réexamens déjà datés (${live.length-auto}).`,late&&`Relancer les actions en retard (${late}).`,(missing||undated)&&'Compléter les responsables ou les échéances manquants.',open.some(a=>a.Statut==='Partiellement')&&`Vérifier ce qui reste à faire pour les actions partiellement réalisées (${open.filter(a=>a.Statut==='Partiellement').length}).`,invalid&&`Vérifier les dates de réexamen conservées après une levée de veille (${invalid}).`].filter(Boolean).map(x=>'<li>'+x+'</li>').join('')+'</ul>';if(include&&c.Conclusion)html+='<div data-note><h2>Conclusion de la cellule de veille</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(c.Conclusion)+'</p></div>';extra=`<details ${msg||dirty[id]?'open':''}><summary>Conclusion de la cellule de veille · facultative</summary><textarea id="note" maxlength="350" rows="3" placeholder="350 caractères maximum, sans donnée nominative">${esc(drafts[id]??c.Conclusion)}</textarea><section><button id="save">Enregistrer</button>${c.Conclusion&&!dirty[id]?`<label><input id="add" type="checkbox" ${include?'checked':''}> J’ai vérifié l’anonymat de la conclusion enregistrée. L’inclure dans la synthèse.</label>`:''}<span id="status">${esc(msg)}</span></section></details>`}if(m===1)html=table(['Élève','Classe','Décision synthétique','Responsable','Réexamen'],rows.map(s=>[label(s.Eleve),cl(s.Eleve),s.Action||s.Statut||'À compléter',pn(s.Responsable)||'Non indiqué',next(s)]));if(m===2){controls=`<select id="owner" aria-label="Responsable"><option value="0">Choisir un responsable</option>${opts(people,who,x=>x.Nom)}</select>`+(road.length?'<button id="mail">Brouillon .eml</button><span>Destinataire à compléter avant envoi</span>':'');html=road.length?'<h2>'+esc(pn(who))+' · '+road.length+' action'+(road.length>1?'s':'')+' en cours</h2>'+table(['Élève · classe','Action','Échéance','Prochain point'],road):people.length?'Sélectionnez un responsable pour afficher ses actions ouvertes.':'Aucune action ouverte attribuée.'}if(m===3){controls=`<label><input type="checkbox" id="conf" ${S.conf?'checked':''}> Inclure les notes confidentielles</label>`;html=body()}root.innerHTML=`<section><strong>VIGIE 5.6.0</strong><select id="meeting" aria-label="Séance">${opts(S.cells,id,x=>'Cellule de veille n° '+x.Numero+' · '+dfr(x.Date))}</select><button id="refresh">Actualiser</button></section><nav>${names.map((n,i)=>`<button id="m${i}" class="${m===i?'on':''}">${n}</button>`).join('')}<button id="openPP">Communiquer avec les PP</button></nav><section>${controls}${m!==2||road.length?'<button class="go" id="print">Imprimer / PDF</button>':''}</section>${extra}<article>${m===3?'':`<small>VIGIE &nbsp; / &nbsp; ${esc(heading)}</small><h1>${names[m]}</h1>`}${html}<footer>${m?'Confidentiel · Réservé aux destinataires habilités':'Direction · Synthèse non nominative'} &nbsp; · &nbsp; ${esc(heading)}</footer></article>`;const on=(k,f,event='onclick')=>{if($(k))$(k)[event]=f};names.forEach((n,i)=>on('m'+i,()=>{m=i;reset()}));function reset(){who=0;S.conf=include=false;msg='';draw()}on('meeting',e=>{S.cid=+e.target.value;reset()},'onchange');on('owner',e=>{who=+e.target.value;draw()},'onchange');on('conf',e=>{S.conf=e.target.checked;draw()},'onchange');on('add',e=>{include=e.target.checked;msg='Conclusion enregistrée';draw()},'onchange');on('note',e=>{drafts[id]=e.target.value;dirty[id]=true;$('status').textContent='Modifications non enregistrées';if($('add')){$('add').disabled=true;$('add').checked=false;include=false;root.querySelector('[data-note]')?.remove()}},'oninput');on('save',async()=>{if(busy)return;busy=true;$('note').disabled=true;const v=$('note').value.trim();try{const current=by(toRows(await grist.docApi.fetchTable('Cellules')),id);if(!current||(current.Conclusion||'')!==(c.Conclusion||''))throw Error();await grist.docApi.applyUserActions([['UpdateRecord','Cellules',id,{Conclusion:v}]]);c.Conclusion=v;include=false;delete drafts[id];dirty[id]=false;msg='Conclusion enregistrée'}catch{msg='Échec de l’enregistrement. Actualisez et vérifiez les droits et la conclusion.'}finally{busy=false;draw()}});on('openPP',showPP56);on('refresh',load);on('print',()=>{let w=window.open('','_blank');if(!w)return alert('Autorisez les fenêtres d’impression pour ce document.');w.document.write('<!doctype html><meta charset="utf-8"><title>VIGIE · '+names[m]+'</title><style>'+style.textContent+'</style>'+root.querySelector('article').outerHTML);w.document.close();w.focus();setTimeout(()=>w.print(),300)});on('mail',()=>{const text='Bonjour,\r\n\r\nVoici vos actions ouvertes pour la cellule de veille du '+date+'.\r\n\r\n'+road.map(r=>r[0]+' — '+r[1]+'\r\nÉchéance : '+r[2]+' · Prochain point : '+r[3]).join('\r\n\r\n')+'\r\n\r\nMerci de signaler leur avancement avant le prochain point.\r\nDiffusion confidentielle.';const eml='X-Unsent: 1\r\nSubject: Cellule de veille du '+date+' - Actions en cours\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n'+btoa(unescape(encodeURIComponent(text))).match(/.{1,76}/g).join('\r\n')+'\r\n';let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([eml],{type:'message/rfc822'}));a.download='VIGIE-actions-'+id+'-'+who+'.eml';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})}async function load(){try{const a=await Promise.all(['Cellules','Eleves','Suivis','Personnels','Actions'].map(n=>grist.docApi.fetchTable(n)));[S.cells,S.eleves,S.suivis,S.pers,S.acts]=a.map(toRows);S.cells=S.cells.filter(c=>c.Numero&&['Clôturée','Historique'].includes(c.Phase)).sort((a,b)=>b.Date-a.Date);if(!by(S.cells,S.cid))S.cid=S.cells[0]?.id;who=0;include=S.conf=false;msg='';draw()}catch(e){root.textContent='Restitution indisponible. Vérifiez vos accès et rechargez la page. '+e.message}}load()})();
async function showPP56(){
 const dialog=document.createElement('dialog');dialog.style.cssText='width:min(1150px,96vw);height:92vh;padding:14px;border:0;border-radius:12px;background:#eff4f7';
 dialog.setAttribute('aria-label','Communiquer avec les PP');
 dialog.innerHTML='<button style="cursor:pointer;padding:9px 14px;border:0;background:#143657;color:white;border-radius:6px">Fermer et revenir</button><div></div>';
 dialog.firstChild.onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();document.body.appendChild(dialog);
 const scope=dialog.lastChild.attachShadow({mode:'open'});dialog.showModal();
 scope.innerHTML="<style>*{box-sizing:border-box}body{margin:0;background:#F4F5FA;font-family:Inter,system-ui,sans-serif;font-size:14px;color:#161A33}#app{padding:12px 16px}.bar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.sp{flex:1}select{font:inherit;padding:8px 10px;border:1px solid #C5CAD9;border-radius:8px;background:#fff}button{font:inherit;font-weight:600;border:0;color:#fff;background:#000091;border-radius:8px;padding:10px 18px;cursor:pointer}.chk{background:#FEF0C7;color:#93370D;border-radius:8px;padding:8px 12px;margin-bottom:10px}.cls{background:#fff;border:1px solid #DCDFEA;border-radius:8px;padding:8px 12px;margin-bottom:8px}.ct{font-weight:700;margin-bottom:4px}.el{display:inline-block;margin:2px 14px 2px 0}.prev{background:#fff;border:1px solid #DCDFEA;border-radius:10px;padding:14px;overflow:auto}.prev .pg{border-bottom:2px dashed #C5CAD9;margin-bottom:14px}.prev table{border-collapse:collapse;width:100%;font-size:13px}.prev th,.prev td{border:1px solid #999;padding:5px 7px;text-align:left;vertical-align:top}.prev th{background:#E8EAF6}.prev h1{font-size:18px;margin:0 0 4px}.prev .mut{color:#555}.prev .conf{font-size:12px;color:#555}.err{background:#FEE4E2;color:#B42318;padding:8px 12px;border-radius:8px}</style><div id=\"msg\"></div><div id=\"app\">Chargement…</div>\n<style media=\"screen\">body{font-family:system-ui,sans-serif;background:#f3f6f7;color:#152e38}#app{max-width:1480px;margin:auto;padding:16px}.ctl{border-left:4px solid #08786d;padding:15px;background:white;margin:0 0 16px}.ctl strong{color:#006458;font-size:18px}.ctl summary{margin-top:12px;cursor:pointer;font-weight:600}.ctl p{padding:8px 0;border-bottom:1px solid #dfe8e9}#notice3{color:#912c12;font-weight:600}.btn,.stu.cur{background:#005e58!important;color:white}.stu.cur .lab{color:white}.row,.r,.bar,.actr{flex-wrap:wrap}button:focus-visible{outline:3px solid #db681d;outline-offset:3px}input,select,textarea,.colL,.colR{max-width:100%;min-width:0}#app{overflow:auto}@media(max-width:680px){#app .grid2{grid-template-columns:1fr}.lst{max-height:230px;overflow:auto}}</style><style>#app{max-width:1060px}h1{font-size:clamp(21px,3vw,30px);letter-spacing:-.03em}.line{display:block;padding:10px 0;border-bottom:1px solid #e1ecea;overflow-wrap:anywhere;cursor:pointer}input[type=checkbox]{accent-color:#006458;margin-right:10px}textarea{width:100%;padding:12px;font:inherit;border:1px solid #98b3b0;border-radius:6px}.bar label{flex:1;min-width:0}.bar select{display:block;width:100%;margin-top:7px}.ctl button{margin-top:16px;background:#006458;color:white;white-space:normal}button:disabled{opacity:.5;cursor:default}.prev{overflow:auto}.ctl{line-height:1.55}.ctl p{margin:6px 0} @media(max-width:640px){.bar{display:block}.bar label{display:block;margin-bottom:12px}#app{padding:8px}}@media print{#app>:not(.prev){display:none!important}.prev{overflow:visible}}\n</style><style>#lot55 button{background:#e2eef7;color:#173959}#lot55 button[aria-pressed=true]{background:#00645e;color:white}#prior55:not(:empty){border-left:4px solid #b66213;padding:12px;background:#fff2df}#app button:disabled{opacity:.52}#app textarea{width:100%;font:inherit}</style>";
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
  else{try{window.print();}catch(e2){scope.getElementById('msg').innerHTML='<div class="err">Impression bloquée : autorisez les fenêtres surgissantes pour ce site.</div>';}}
}
function sourceCVE(s){let c=s&&by(S.cells,s.Cellule);return c?'Cellule de veille '+c.Numero+' · '+dfr(c.Date):'Séance à vérifier'}
function warning(){return S.cells.filter(c=>c.Numero&&!['Clôturée','Historique'].includes(c.Phase)).map(c=>'<div class="ctl">Cellule de veille '+esc(c.Numero)+' · '+esc(c.Phase||'à préparer')+' — décisions exclues tant que cette séance reste ouverte.</div>').join('')}
let meeting=0, generation=0;
const el=id=>scope.getElementById(id);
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
  scope.querySelectorAll('[data-group]').forEach(b=>{const g=gs[+b.dataset.group];b.setAttribute('aria-pressed',String(ready.includes(g)));b.onclick=()=>{S.cls=g.c;render()}})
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
 const boxes=Array.from(scope.querySelectorAll('[data-s]')),stamp=stamp55(g);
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
  scope.querySelectorAll('[data-e]').forEach(x=>x.onchange=()=>{S.off[x.dataset.e]=!x.checked;render()});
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
await load();

}
