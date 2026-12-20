import {initSettings,setupScreens,setupActions,mountSetup,clearTemplates} from './setup.js';
import {questions,branches,initial,route,update,profile,choices,multiple,inDevelopment} from './flow.js';

const $=q=>document.querySelector(q);
const screen=$('#screen'), dialog=$('dialog');
const key='ayvo.setup.v1';
const integrated=true;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
  back:'M19 12H5m6-6-6 6 6 6', next:'M5 12h14m-6-6 6 6-6 6', reset:'M4 10a8 8 0 1 1 1.4 7M4 4v6h6',
  tick:'m5 12 4 4 10-10', plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18 18 6',
  bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 3v4m8-4v4M3 10h18m-13 5 2 2 5-4',
  folder:'M2 7q0-3 3-3h4l3 3h7q3 0 3 3v8q0 2-2 2H4q-2 0-2-2zm1 3h18',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  check:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6',
  disc:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 12a6 6 0 0 1 6-6',
  wave:'M2 11v2m4-6v10M10 3v18m4-15v12m4-9v6m4-5v4',
  share:'M12 15V3m-4 4 4-4 4 4M6 10H4v10h16V10h-2',
  progress:'M3 19V9m6 10V4m6 15v-7m6 7V6',
  phone:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2Zm3 17h2',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  edit:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1ZM15 5l4 4',
  eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  star:'m12 3 3 6 6 .8-4.5 4.5 1.2 6.4-5.7-3-5.7 3 1.2-6.4L3 9.8 9 9Z'
};
const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>`;
const logo=i=>[
  '<img src="fl.png" alt="">',
  '<svg class="live" aria-hidden="true" viewBox="0 0 45 21"><path d="M0 0h3v21H0zM6 0h3v21H6zM12 0h3v21h-3zM18 0h3v21h-3zM24 18h21v3H24zM24 12h21v3H24zM24 6h21v3H24zM24 0h21v3H24z"/></svg>',
  '<img src="logic.png" alt="">',icon('wave'),icon('plus')
][i];

let state=initial();
const cursorKey=key+'.cursor';
function read(storageName,entry){
  try{return JSON.parse(window[storageName].getItem(entry));}catch{return null;}
}

const saved=read('sessionStorage',key);
try {
  if(saved?.expires>Date.now()&&route(saved.answers).includes(saved.step))state=saved;
} catch {}
let a=state.answers;
if(integrated&&state.step==='welcome')state.step='firstName';
state.drafts??={};
let loadingPhoto=false,activeSetup;
initSettings(a);

function save(){
  state.expires=Date.now()+24*3600000;
  try {sessionStorage.setItem(key,JSON.stringify(state));}
  catch {$('#notice').textContent='Autorise le stockage dans ton navigateur pour conserver ta progression.';}
}
function rememberCursor(){
  const field=document.activeElement;
  const cursor={step:state.step,y:scrollY};
  if(screen.contains(field)&&field.matches('textarea,input:not([type=file])')&&field.name&&field.name!=='password'){
    Object.assign(cursor,{name:field.name,start:field.selectionStart,end:field.selectionEnd,top:field.scrollTop});
  }
  try{sessionStorage.setItem(cursorKey,JSON.stringify(cursor));}catch{}
}

window.addEventListener('pagehide',rememberCursor);
document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberCursor();});
window.addEventListener('pageshow',e=>{if(e.persisted&&!read('sessionStorage',key))location.reload()});
const set=(name,value)=>{update(a,name,value);save()};
const text=(name,placeholder,max,defaultValue='')=>`<input class="text" name="${name}" value="${esc(a[name]??defaultValue)}" aria-label="${placeholder}" placeholder="${placeholder}" maxlength="${max}" autocomplete="off">`;
const title=(t,p='')=>`<h1 id="question" tabindex="-1">${t}</h1>${p?`<p class="lead">${p}</p>`:''}`;
const button=(id,label,cls='link')=>`<button type="button" class="${cls}" data-action="${id}">${label}</button>`;
const item=(symbol,head,copy='')=>`<div class="item">${icon(symbol)}<div><strong>${esc(head)}</strong>${copy?`<p>${esc(copy)}</p>`:''}</div></div>`;
const avatar=()=>`<span class="avatar">${a.photo?`<img alt="" src="${esc(a.photo)}">`:esc((a.artist?.trim()||a.firstName||'A').slice(0,1).toUpperCase())}</span>`;
const art=`<div class="project-fan" role="group" aria-label="Projets FL Studio terminés">
  ${['Eclipse','Minuit','Horizon'].map((name,i)=>`<button type="button" class="project-file" data-slot="${i-1}" aria-label="${name}.flp, projet terminé" aria-pressed="${i===1}">
    <img class="project-art" src="${name.toLowerCase()}.jpg" alt="" draggable="false">
    <span><img src="fl.png" alt="" draggable="false"><strong>${name}.flp</strong><small>${icon('tick')} Terminé</small></span>
  </button>`).join('')}
</div>`;
function showProject(button){
  const fan=button.parentElement;
  const current=fan.querySelector('[aria-pressed=true]');
  const next=button===current?(button.nextElementSibling||fan.firstElementChild):button;
  fan.classList.add('touched');
  current.dataset.slot=next.dataset.slot;
  current.setAttribute('aria-pressed','false');
  next.dataset.slot='0';
  next.setAttribute('aria-pressed','true');
}
const softwareNote=()=>inDevelopment(a)?'Compatibilité en développement. On peut te prévenir par e-mail.':'L’intégration automatique est disponible avec FL Studio uniquement.';
function choiceList(id){
  const q=questions[id];
  const many=multiple(id),selected=choices(a,id);
  return title(q.title,many?'Plusieurs choix possibles.':id==='habits'?`Une estimation suffit, ${esc(a.firstName)}.`:'')+
    `<div class="options" role="group" aria-labelledby="question">${q.options.map((name,i)=>
      `<button type="button" class="option" data-pick="${i}" aria-pressed="${selected.includes(i)}">${id==='software'?`<span class="software">${logo(i)}</span>`:''}<span>${esc(name)}</span><i>${icon('tick')}</i></button>`).join('')}</div>`+
    (id==='software'?`<p class="note" role="status">${softwareNote()}</p>`:'');
}
function waitlist(){
  const other=questions.software.options[a.software]==='Autre';
  const name=other?'ton logiciel':questions.software.options[a.software];
  return title('C’est en <em>développement.</em>',`Laisse ton e-mail, on te préviendra dès qu’AYVO sera compatible avec ${name}.`)+
    `<div class="fields">
      ${other?text('otherSoftware','Nom de ton logiciel',60):''}
      <input class="text" type="email" name="alertEmail" value="${esc(state.drafts.alerts?.[a.software])}" placeholder="Adresse e-mail" aria-label="Adresse e-mail" maxlength="160" autocomplete="off" spellcheck="false" autocapitalize="off">

      <p class="note">Envoie la demande depuis ta messagerie à contact@ayvobeatmaker.com.</p>
    </div>`;
}
function difficulties(){
  return title('Qu’est-ce qui te freine le plus actuellement ?', 'Plusieurs choix possibles. Le premier est ta priorité.')+
  `<div class="options multi">${Object.entries(branches).map(([id,b])=>{
    const rank=a.difficulties.indexOf(id);
    return `<div class="pair"><button type="button" class="option" data-pick="${id}" aria-pressed="${rank>=0}">${icon(b.icon)}<span>${b.name}</span><i>${rank===0?icon('star'):icon('tick')}</i></button>
    ${rank>0?`<button type="button" class="promote" data-first="${id}" title="En faire ma priorité" aria-label="Priorité pour ${b.name}">${icon('star')}</button>`:''}</div>`;
  }).join('')}</div><p class="note" id="priority">${a.difficulties.length>1?'Touche une étoile pour changer de priorité.':''}</p>`;
}
function advice(){
  const picks=a.difficulties.slice(0,2);
  return title(`On commence par là, <em>${esc(a.firstName)}.</em>`)+
    `<div class="rows">${picks.map(id=>{
      const q=branches[id];
      const first=choices(a,id)[0];
      const intro=id==='time'&&first===1&&a.software!==0?'Loop Exporter est en test uniquement pour FL Studio.':q.advice[first];
      return item(q.icon,intro,id==='time'&&a.software!==0?'Tu peux déjà classer tes exports manuels dans la bibliothèque.':q.detail);
    }).join('')}</div>`;
}
function flame(){
  return `<div class="ignition"><img src="flame.png" alt=""><b>1</b></div>`+
    title('Ta première <em>flamme !</em>','Tes préréglages sont prêts. Reviens composer demain pour continuer ta série.');
}
const presetNames=p=>[
  p.presetObjectives.length?p.presetObjectives.length+' étape'+(p.presetObjectives.length>1?'s':''):'',
  p.presetExports.length?p.presetExports.length+' piste'+(p.presetExports.length>1?'s':''):'Aperçu',
  p.defaultTemplate?'Template':'',p.publicationPreferences?'YouTube':'',p.siteUrl?'Mon site':''
].filter(Boolean).join(' · ');
function profileForm(){
  return title('Fais de cet espace <em>le tien.</em>')+
    `<div class="profile"><button type="button" data-action="photo" aria-label="Choisir une photo de profil">${avatar()}<span class="add">${icon('plus')}</span></button>
    <input hidden type="file" id="photo" accept="image/jpeg,image/png,image/webp">
    <strong id="alias">${esc(a.artist||a.firstName)}</strong>
    ${button(a.photo?'remove':'photo',a.photo?'Retirer la photo':'Ajouter une photo (facultatif)')}
    </div><label class="artist">Nom d’artiste ou pseudo${text('artist','Ton pseudo',32)}</label>`;
}
function prepared(){
  const p=profile(a);
  return title(`On prépare ton espace Ayvo, <em>${esc(p.firstName)}.</em>`)+
   `<div class="checklist">${[['Ton profil',p.artistName],['Tes préréglages',presetNames(p)],['Tes recommandations',p.recommendations.map(r=>r.title).join(' · ')],['Ton espace de travail',p.software]].map(([k,v])=>item('tick',k,v)).join('')}</div>`;
}
function summary(){
  const p=profile(a);
  return title('Ton espace Ayvo est <em>prêt.</em>')+`<div class="identity">${avatar()}<div><strong>${esc(p.artistName)}</strong><p>${esc(p.ambitions.join(' '))}</p></div></div>
    <div class="rows">${item('wave','Tes préréglages',presetNames(p))}
    ${p.recommendations.map(r=>item(r.icon,r.title,r.detail)).join('')}</div>${button('changePresets','Modifier mes préréglages')}`;
}

const screens={firstName:()=>art+title('Comment peut‑on <em>t’appeler&nbsp;?</em>')+text('firstName','Ton prénom',28),
  waitlist,difficulties,advice,flame,profile:profileForm,prepare:prepared,summary};
function actions(id){
  const label={waitlist:'Préparer mon e-mail',prepare:'Voir mon espace',summary:'Créer mon compte'}[id]||'Continuer';
  const extra=id==='summary'?`<label class="terms"><input type="checkbox" id="terms" ${a.accepted?'checked':''}><span>J’accepte les <button class="link" data-action="terms" type="button">conditions d’utilisation</button> et la <a href="/privacy.html" target="_blank" rel="noopener">politique de confidentialité</a>.</span></label>`:'';
  return `${extra}<p id="error" role="alert" hidden></p><button class="primary" type="submit">${label}${icon('next')}</button>`+
    (id==='waitlist'?button('back','Changer de logiciel'):id==='summary'?'<a class="link" href="/app/">J’ai déjà un compte</a>':'');
}
function paint(direction='next'){
  activeSetup?.dispose();activeSetup=null;
  const setup=setupScreens(a,title,icon);
  const id=state.step;
  if(id==='profile'&&a.artist==null)a.artist=a.firstName;
  const trail=route(id==='software'?{...a,software:0}:a);
  const position=trail.indexOf(id)+1;
  $('#progress').value=position/trail.length;
  $('#progress').setAttribute('aria-valuetext',`Étape ${position} sur ${trail.length}`);
  $('#back').hidden=$('#reset').hidden=id==='welcome';
  screen.dataset.step=id;
  screen.innerHTML=`<section>${setup[id]?setup[id]():screens[id]?screens[id]():choiceList(id)}</section><footer>${setup[id]?setupActions(id,a):actions(id)}</footer>`;
  if(setup[id])activeSetup=mountSetup({state,save,paint,error,move,adjacent});
  $('.primary').disabled=(id in questions&&!choices(a,id).length)||(id==='difficulties'&&!a.difficulties.length);
  if(direction!=='stay'){
    screen.className='';
    void screen.offsetWidth;
    screen.className=direction;
    window.scrollTo(0,0);
    $('#question').focus({preventScroll:true});
  }
  if(id==='firstName'&&matchMedia('(pointer:fine)').matches)$('input').focus({preventScroll:true});
  save();
}
function move(step,dir='next'){
  state.step=step;loadingPhoto=false;

  paint(dir);
}
function adjacent(delta){
  if(activeSetup?.busy)return;
  const path=route(a),step=path[path.indexOf(state.step)+delta];
  if(integrated&&step==='welcome')return location.assign('/');
  if(delta===-1&&step==='flame')return move('upload','back');
  if(step)move(step,delta===1?'next':'back');
}
function error(msg){
  $('#error').hidden=!msg;
  $('#error').textContent=msg;
}
screen.onsubmit=e=>{
  e.preventDefault();
  const id=state.step;
  if($('.primary').disabled||loadingPhoto)return;
  if(id==='waitlist'){
    const software=($('[name=otherSoftware]')?.value??questions.software.options[a.software]).trim();
    const input=$('[name=alertEmail]');
    const email=input.value.trim();
    if(!software)return error('Indique le nom de ton logiciel.');
    if(!input.validity.valid||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email))return error('Vérifie ton adresse e-mail.');

    const body=encodeURIComponent('Bonjour, je souhaite être prévenu quand AYVO sera disponible pour '+software+'. Mon adresse est '+email+'.');
    location.href='mailto:contact@ayvobeatmaker.com?subject=AYVO%20%20'+encodeURIComponent(software)+'&body='+body;
    return;
  }
  if(id==='summary'){
    if(!$('#terms').checked)return error('Accepte les conditions pour continuer.');
    const {artistName,photo,presetObjectives,presetExports,publicationPreferences,siteUrl}=profile(a);
    try {
      sessionStorage.setItem('ayvo.setup.pending',JSON.stringify({artistName,photo,presetObjectives,presetExports,publicationPreferences,siteUrl,expires:Date.now()+2*3600000}));
    } catch {return error('Autorise le stockage du navigateur pour continuer.');}
    location.assign('/app/?inscription=1');
    return;
  }
  if(activeSetup)return activeSetup.submit();
  if(['firstName','profile'].includes(id)){
    const field=id==='profile'?'artist':id;
    const value=a[field]?.trim();
    if(id==='profile'&&(!/[\p{L}\p{N}]/u.test(value)||/[\s\p{Cc}]/u.test(value)))return error('Choisis un pseudo sans espace avec au moins une lettre ou un chiffre.');
    if(!value)return error({firstName:'Indique ton prénom.',profile:'Choisis un pseudo.'}[id]);
    a[field]=value;
  }
  adjacent(1);
};
screen.oninput=e=>{
  const field=e.target.name;
  error('');
  if(field==='alertEmail'){
    state.drafts.alerts??={};
    state.drafts.alerts[a.software]=e.target.value;
    save();
  }
  if(['artist','firstName','email','otherSoftware'].includes(field)){
    if(field==='firstName'&&a.artist===a.firstName)a.artist=e.target.value;
    set(field,e.target.value);
    if(field==='artist'){
      $('#alias').textContent=a.artist||a.firstName;
      if(!a.photo)$('.avatar').textContent=(a.artist.trim()||a.firstName)[0].toUpperCase();
    }

  }
  if(e.target.id==='terms')set('accepted',e.target.checked);
};
screen.onchange=async e=>{
  if(e.target.id!=='photo'||!e.target.files.length)return;
  const target=e.target;
  const file=target.files[0];
  target.value='';
  loadingPhoto=true;$('.primary').disabled=true;
  const url=URL.createObjectURL(file);
  try{
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15000000)throw Error();
    const img=new Image();img.src=url;await img.decode();
    if(!target.isConnected)return;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    const size=Math.min(img.width,img.height);
    canvas.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,256,256);
    set('photo',canvas.toDataURL('image/jpeg',.88));paint('stay');
  }catch{if(target.isConnected)error('Choisis une image JPG, PNG ou WebP de moins de 15 Mo.');}
  finally{URL.revokeObjectURL(url);if(state.step==='profile'){loadingPhoto=false;$('.primary').disabled=false;}}
};
function modal(reset){

  $('dialog article').innerHTML=reset?`<h2 id="modal-title">Recommencer ?</h2><p>Ton brouillon et la template ajoutée ici seront effacés.</p>${button('clear','Recommencer','primary')}${button('close','Annuler')}`:
    `<h2 id="modal-title">Conditions d’utilisation</h2><p>Utilise uniquement des contenus que tu es autorisé à partager. La création du compte ne déclenche aucun paiement.</p><p>L’abonnement est de 22,99 € par mois ou 199,99 € par an. Il se renouvelle automatiquement, sans essai gratuit. Tu peux l’annuler à tout moment depuis ton compte.</p><p>L’accès à vie coûte 249 € en une seule fois, sans renouvellement, dans la limite de 50 places.</p><p><a href="/privacy.html" target="_blank" rel="noopener">Politique de confidentialité</a></p>${button('close','Fermer','primary')}`;
  dialog.showModal();
}
function multi(ids,focus){
  set('difficulties',ids);paint('stay');
  const current=$('[data-pick="'+focus+'"]');current?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.type==='submit')return;
  if(b.matches('.project-file'))return showProject(b);
  const {action,pick,first,os}=b.dataset;
  if(pick!==undefined){
    if(multiple(state.step)){
      const selected=choices(a,state.step),i=Number(pick),checked=selected.includes(i);
      set(state.step,checked?selected.filter(n=>n!==i):[...selected,i]);
      b.setAttribute('aria-pressed',String(!checked));
      $('.primary').disabled=!a[state.step].length;
      return;
    }
    if(state.step==='difficulties')return multi(a.difficulties.includes(pick)?a.difficulties.filter(id=>id!==pick):[...a.difficulties,pick],pick);

    set(state.step,Number(pick));
    screen.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    $('.primary').disabled=false;
    if(state.step==='software')$('.note').textContent=softwareNote();
    return;
  }
  if(first)return multi([first,...a.difficulties.filter(id=>id!==first)],first);
  switch(action||b.id){
    case 'back':adjacent(-1);break;
    case 'reset':modal(true);break;
    case 'terms':modal(false);break;
    case 'close':dialog.close();break;
    case 'clear':
      dialog.close();
      if(a.template)clearTemplates(state.templateOwner).catch(()=>{$('#notice').textContent='La template n’a pas pu être supprimée du navigateur.'});
      state=initial();state.drafts={};state.resetId=crypto.randomUUID();
      if(integrated)state.step='firstName';
      a=state.answers;initSettings(a);sessionStorage.removeItem('ayvo.setup.pending');paint('back');break;
    case 'photo':$('#photo').click();break;
    case 'remove':set('photo',null);paint('stay');break;
    case 'changePresets':move('objectives','back');break;
  }
});
document.addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.closest('a'))return;
  const typing=e.target.matches('input,textarea');
  if(!typing&&/^[1-9]$/.test(e.key)){
    e.preventDefault();screen.querySelectorAll('[data-pick]')[+e.key-1]?.click();
  }
  if(e.key==='Enter'&&!typing&&(!e.target.closest('button')||(!multiple(state.step)&&e.target.matches('[data-pick][aria-pressed=true]:focus:not(.multi *)')))){
    e.preventDefault();screen.requestSubmit();
  }
  if(!typing&&e.key==='ArrowLeft'){e.preventDefault();adjacent(-1);}
});
$('#back').innerHTML=icon('back');$('#reset').innerHTML=icon('reset');
if(integrated){
  const actions=document.createElement('div');
  actions.className='site-actions';
  $('.top').append(actions);
  actions.append($('#reset'));
  actions.insertAdjacentHTML('beforeend',`<a href="/" class="round" title="Retour au site" aria-label="Retour au site">${icon('close')}</a>`);
}

paint();

const cursor=read('sessionStorage',cursorKey);
if(saved&&cursor?.step===state.step){
  const field=screen.elements.namedItem(cursor.name);
  if(field&&field.name!=='password'&&field.type!=='file'){
    field.focus({preventScroll:true});
    if(cursor.start!=null)field.setSelectionRange(cursor.start,cursor.end);
    field.scrollTop=cursor.top;
  }
  window.scrollTo(0,cursor.y);
}
