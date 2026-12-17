import {audioPresets,objectives} from './flow.js';
import {normalizePresetObjectives,normalizePresetExports} from './desktop/project-presets.js';
import {localTemplates} from './desktop/fl-templates.js';
import {studioAppearance,studioIntroHas,toggleStudioIntro} from './desktop/studio-video-model.js';
import {createStudioFrameRenderer} from './desktop/studio-video-frame.js';
import {publicationPreferences,renderPublicationDescription,renderPublicationTitle} from './desktop/publication-model.js';
import {siteUrl} from './desktop/studio-site-model.js';

const introSelected=(intro,key)=>key==='none'?intro==='none':studioIntroHas(intro,key);
const demo={title:'Minuit',bpm:140,musicalKey:'Fa mineur'};
const categories={starter:'Start',version:'Version'};
const sites=['VVAULT','BeatStars','Mon site'];
const $=q=>document.querySelector(q);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chip=(name,key,selected,kind='choice')=>`<button type="button" class="chip" data-${kind}="${esc(key)}" aria-pressed="${selected}">${esc(name)}</button>`;
const note=t=>`<p class="note">${t}</p>`;
const sub=(action,label)=>`<button type="button" class="link" data-setup="${action}">${label}</button>`;
const custom=placeholder=>`<div class="custom"><input type="text" name="custom" class="text" maxlength="120" placeholder="${placeholder}" aria-label="${placeholder}"><button type="button" data-setup="add" aria-label="Ajouter">+</button></div>`;
const slider=(key,label,value,max=100,step=1)=>`<label class="tune"><span>${label}</span><span class="rail"><progress aria-hidden="true" max="${max}" value="${value}"></progress><input type="range" min="0" max="${max}" step="${step}" value="${value}" data-tune="${key}" aria-label="${label}"></span><output>${value}${key==='duration'?' s':' %'}</output></label>`;
const token=t=>`<button type="button" data-token="(${t})">(${t})</button>`;
export const templateStore=trial=>localTemplates('setup:'+trial);
export async function clearTemplates(trial){
  const store=templateStore(trial);
  for(const entry of (await store.list()).items)await store.remove(entry.id);
}
export function initSettings(a){
  a.objectives??=[];
  a.extraAudio??=[];
  a.youtube??={...publicationPreferences().youtube,appearance:studioAppearance()};
  a.siteKind??=2;
}
export function setupScreens(a,title,icon){
  const y=a.youtube,look=y.appearance;
  return {
    objectives:()=>title('Tes <em>objectifs de projet.</em>','Quelles étapes veux-tu cocher pour savoir où tu en es sur chaque prod ?')+
      `<div class="setup">
      <div class="picks goals">${[...new Set([...objectives,...a.objectives])].map(o=>chip(o,o,a.objectives.includes(o))).join('')}</div>
      ${custom('Ajouter une étape')}
      <p class="note" id="order"></p></div>`,
    presets:()=>title('Tes <em>audios.</em>')+
      `<div class="setup audio-settings">
        <div class="base-track">${icon('wave')} Aperçu <span>→</span> Export final</div>
        <p>Quand ta prod est finie, l’export final remplace l’aperçu au même endroit.</p>
        ${['version','starter'].map(type=>`<div class="audio-group"><h2>${categories[type]}s</h2>
          <p>${type==='version'?'Exporte ta loop ou garde une version sans mix. Ta prod reste en cours.':'Tu pars de la loop d’un autre beatmaker ou d’une acapella ? Garde-la avec ton projet.'}</p>
          <div class="picks">${[...audioPresets,...a.extraAudio].filter(p=>p.type===type).map(p=>chip(p.name,p.id,a.presets.includes(p.id))).join('')}
          <button type="button" class="chip" data-add-type="${type}" aria-label="Ajouter une ${type==='version'?'version':'piste de départ'}">+</button></div></div>`).join('')}
        <div id="add-track" hidden>${custom('Nom de la piste')}</div>
      </div>`,
    template:()=>title('Ta template <em>FL Studio.</em>','Retrouve tes pistes, tes plugins et ton mix de départ à chaque nouveau projet.')+
      `<div class="setup"><input type="file" id="template-file" accept=".flp" hidden>
      <button type="button" id="drop" data-setup="choose">
        <img src="fl.png" width="46" height="46" alt="">
        <strong>${a.template?esc(a.template.title)+'.flp':'Dépose ta template ici'}</strong>
        <span>${a.template?'Choisir un autre fichier':'ou choisis un fichier .flp'}</span>
      </button>
      ${a.template?sub('remove','Retirer la template'):''}
      ${note('Le fichier reste dans ce navigateur. Tu devras aussi l’ajouter dans l’application sur ton ordi.')}</div>`,
    visuals:()=>title('Le style de tes <em>type beats.</em>')+
      `<div class="setup visual">
      <div class="movie"><canvas aria-label="Aperçu de la vidéo YouTube"></canvas>${sub('replay','↻ Rejouer l’apparition')}</div>
      <div class="controls">
      <div class="intro"><span>Apparition</span><div class="picks">${[['none','Aucun'],['blur','Flou'],['grain','Grain']].map(([key,label])=>chip(label,key,introSelected(look.intro,key),'intro')).join('')}</div></div>
      <div id="timing" ${look.intro==='none'?'hidden':''}>${slider('duration','Durée',look.duration,20,.5)}${slider('intensity','Intensité',look.intensity)}</div>
      ${slider('grain','Grain constant',look.grain)}${slider('corners','Bords arrondis',look.corners)}
      </div></div>`,
    postText:()=>title('Tes posts <em>YouTube.</em>','Touche les mots entre parenthèses. AYVO les remplacera à chaque prod.')+
      `<div class="setup copy">
      <div><label for="yt-title">Titre</label>${token('titre')}</div>
      <input id="yt-title" class="text" name="postTitle" maxlength="100" value="${esc(y.title)}" placeholder="(titre) — Type Beat">
      <div><label for="yt-desc">Description</label>${token('BPM')}${token('clé')}</div>
      <textarea class="text" id="yt-desc" rows="4" name="postDescription" maxlength="5000">${esc(y.description)}</textarea>
      <div class="example"><img src="minuit.jpg" width="46" height="46" alt=""><div><strong id="yt-example"></strong><p id="yt-info"></p></div></div></div>`,
    upload:()=>title('Où postes-tu <em>tes prods ?</em>','Colle le lien de la page où tu ajoutes un morceau. Tu pourras la copier dans Studio sur ton ordi pour y glisser ta prod et sa cover.')+
      `<div class="setup upload"><div class="picks">${sites.map((s,i)=>chip(s,i,a.siteKind===i,'site')).join('')}</div>
      <label for="site">Page d’upload</label><input id="site" class="text" name="site" type="url" autocomplete="off" spellcheck="false" autocapitalize="off" value="${esc(a.siteDraft??a.siteUrl)}">
      ${note('Ton lien reste dans ce navigateur.')}</div>`
  };
}

export function setupActions(id,a){
  const labels={objectives:'Continuer',presets:'Continuer',template:a.template?'Utiliser cette template':'Passer cette étape',visuals:'Continuer',postText:'Enregistrer mes préréglages',upload:'Enregistrer ma page'};
  const extra=id==='visuals'?sub('skip-post','Je ne poste pas de type beat'):id==='upload'?sub('skip-site','Je le ferai plus tard'):'';
  return `<p id="error" role="alert" hidden></p><button class="primary" type="submit">${labels[id]}</button>${extra?`<div class="switch">${extra}</div>`:''}`;
}

function studioPreview(y,error){
  const canvas=$('.visual canvas'),image=new Image();
  let draw,frame,renderedIntro,ready=false;
  function play(animate){
    if(!draw||!canvas.isConnected)return;
    cancelAnimationFrame(frame);
    const start=performance.now();
    let last=-1;
    const duration=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?y.appearance.duration:0;
    function tick(now){
      if(!canvas.isConnected)return;
      const elapsed=(now-start)/1000;
      const index=Math.floor(elapsed*30);
      if(index!==last||elapsed>=duration)draw(duration?elapsed:y.appearance.duration);
      last=index;
      if(elapsed<duration)frame=requestAnimationFrame(tick);
    }
    tick(start);
  }
  function refresh(animate=true){
    if(!ready||!canvas.isConnected)return;
    try{
      // The desktop renderer reads slider values from this object each frame.
      if(!draw||renderedIntro!==y.appearance.intro){
        draw=createStudioFrameRenderer(canvas,image,y.appearance);
        renderedIntro=y.appearance.intro;
      }
      play(animate);
    }catch{error('Impossible d’afficher l’aperçu vidéo.')}
  }
  image.onload=()=>{ready=true;refresh()};
  image.onerror=()=>{if(canvas.isConnected)error('Cover indisponible.')};
  image.src='minuit.jpg';
  return {play:()=>play(true),change:refresh,dispose(){cancelAnimationFrame(frame);image.onload=image.onerror=null;draw=null;canvas.width=0;}};
}

export function mountSetup({state,save,paint,error,move,adjacent}){
  const {step:id,answers:a,drafts}=state,form=$('#screen'),section=$('#screen section');
  const y=a.youtube;
  const preview=id==='visuals'?studioPreview(y,error):null;
  const signal=new AbortController();
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:signal.signal});
  let busy=false;
  function pending(value){
    busy=value;
    for(const btn of document.querySelectorAll('button'))btn.disabled=value;
    $('#drop').setAttribute('aria-busy',String(value));
  }
  async function changeTemplate(file){
    if(busy)return;
    error('');
    state.templateOwner??=crypto.randomUUID();
    const store=templateStore(state.templateOwner);
    let next;
    pending(true);
    try{
      if(file){
        if(!/\.flp$/i.test(file.name))throw Error('Choisis une template FL Studio au format .flp.');
        const added=await store.add(file.name.slice(0,-4),file);
        next=added.items.at(-1);
        await store.setDefault(next.id);
      }
      if(a.template)await store.remove(a.template.id);
      a.template=next||null;
      save();pending(false);paint('stay');
    }catch(e){
      pending(false);
      error(e.name==='Error'?e.message:'Impossible de conserver ce fichier dans ce navigateur.');
    }
  }
  function select(key){
    const list=id==='objectives'?a.objectives:a.presets;
    const pos=list.indexOf(key);
    if(pos<0)list.push(key);else list.splice(pos,1);
    section.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(list.includes(b.dataset.choice))));
    order();save();
  }
  function order(){
    if(id==='objectives')$('#order').textContent=a.objectives.length?a.objectives.join('  →  '):'Choisis tes étapes dans l’ordre où tu les fais.';
  }
  function add(){
    const input=section.querySelector('[name=custom]');
    const name=input.value.trim();
    if(!name)return error('Donne un nom à cette étape ou à cette piste.');
    const same=n=>n.toLocaleLowerCase('fr')===name.toLocaleLowerCase('fr');
    if(id==='objectives'){
      const label=[...objectives,...a.objectives].find(same)||name;
      if(!a.objectives.includes(label))a.objectives.push(label);
    }else{
      const type=$('#add-track').dataset.type;
      const found=[...audioPresets,...a.extraAudio].find(p=>same(p.name)&&p.type===type);
      const entry=found||{id:crypto.randomUUID(),type,name};
      if(!found)a.extraAudio.push(entry);
      if(!a.presets.includes(entry.id))a.presets.push(entry.id);
    }
    delete drafts[id];
    save();paint('stay');
  }
  function showTrackInput(type){
    const box=$('#add-track'),field=box.querySelector('input');
    box.hidden=false;box.dataset.type=type;
    field.placeholder='Nom de '+(type==='starter'?'ton start':'ta version');
    field.value=drafts.presets?.value||'';
    return field;
  }
  function finishSetup(){
    if(a.flame)return move('profile');
    a.flame=true;
    move('flame');
  }
  function example(){
    const title=renderPublicationTitle(y.title,demo);
    $('#yt-example').textContent=title||demo.title;
    $('#yt-info').textContent=renderPublicationDescription(y.description,{...demo,title,projectTitle:demo.title}).text.trim().split(/\n+/).join(' · ');
  }
  function siteHint(){
    $('#site').placeholder=['Lien de ta page VVAULT','Lien de ta page BeatStars','https://tonsite.fr/studio'][a.siteKind];
  }
  order();
  if(id==='objectives')section.querySelector('[name=custom]').value=drafts.objectives?.value||'';
  if(id==='presets'&&Object.hasOwn(categories,drafts.presets?.type))showTrackInput(drafts.presets.type);
  if(id==='postText'){
    $('#yt-desc').value=y.description;
    example();
  }
  if(id==='upload')siteHint();
  if(id==='template'){
    const drop=$('#drop'),input=$('#template-file');
    listen(input,'change',()=>{const file=input.files[0];input.value='';if(file)changeTemplate(file)});
    for(const type of ['dragover','dragleave','drop'])listen(window,type,e=>{
      e.preventDefault();
      drop.classList.toggle('over',type==='dragover');
      if(type==='drop'){
        const files=e.dataTransfer.files;
        if(files.length===1)changeTemplate(files[0]);else error('Dépose une seule template .flp.');
      }
    });
  }
  listen(form,'click',e=>{
    const b=e.target.closest('button');
    if(!b||busy)return;
    error('');
    const d=b.dataset;
    if(d.choice!==undefined)select(d.choice);
    if(d.addType){
      drafts.presets={type:d.addType,value:drafts.presets?.value||''};
      showTrackInput(d.addType).focus();save();
    }
    if(d.intro){
      const look=y.appearance;
      look.intro=toggleStudioIntro(look.intro,d.intro,!introSelected(look.intro,d.intro));
      section.querySelectorAll('[data-intro]').forEach(el=>el.setAttribute('aria-pressed',String(introSelected(look.intro,el.dataset.intro))));
      $('#timing').hidden=look.intro==='none';
      save();preview.change(true);
    }
    if(d.token){
      const field=$(d.token==='(titre)'?'#yt-title':'#yt-desc');
      field.setRangeText(d.token,field.selectionStart,field.selectionEnd,'end');
      field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();
    }
    if(d.site!==undefined){
      if(a.siteKind!==Number(d.site)){
        a.siteKind=Number(d.site);a.siteDraft='';$('#site').value='';
        section.querySelectorAll('[data-site]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
        siteHint();save();
      }
      $('#site').focus();
    }
    switch(d.setup){
      case 'add':add();break;
      case 'choose':$('#template-file').click();break;
      case 'remove':changeTemplate(null);break;
      case 'replay':preview.play();break;
      case 'skip-post':a.skipYouTube=true;delete a.publicationPreferences;move('upload');break;
      case 'skip-site':a.siteDraft='';a.siteUrl='';finishSetup();break;
    }
  });
  listen(section,'input',e=>{
    const el=e.target,k=el.dataset.tune;
    if(el.name==='custom')drafts[id]={value:el.value,type:$('#add-track')?.dataset.type};
    if(k){
      y.appearance[k]=Number(el.value);
      el.previousElementSibling.value=el.value;
      el.parentElement.nextElementSibling.textContent=el.value+(k==='duration'?' s':' %');
      preview.change(k==='duration'||k==='intensity');
    }
    if(el.name==='postTitle'||el.name==='postDescription'){
      y[el.name==='postTitle'?'title':'description']=el.value;example();
    }
    if(el.name==='site')a.siteDraft=el.value;
    save();
  });
  listen(section,'keydown',e=>{
    if(e.key==='Enter'&&e.target.name==='custom'){e.preventDefault();add();}
    if(e.target.type==='range')e.stopPropagation();
  });
  return {
    dispose(){signal.abort();preview?.dispose()},
    get busy(){return busy},
    submit(){
      const custom=section.querySelector('[name=custom]');
      if(custom?.value.trim())return add();
      if(id==='objectives')a.objectives=normalizePresetObjectives(a.objectives);
      if(id==='presets')a.extraAudio=normalizePresetExports(a.extraAudio);
      if(id==='visuals')a.skipYouTube=false;
      if(id==='postText'){
        if(!y.title.trim()||y.title.length>100)return error('Choisis un titre de 1 à 100 caractères.');
        if(y.description.length>5000)return error('Limite ta description à 5 000 caractères.');
        a.publicationPreferences=publicationPreferences({configured:true,platforms:['youtube'],youtube:y});
      }
      if(id==='upload'){
        try{
          const url=siteUrl($('#site').value);
          const host=new URL(url).hostname;
          if(a.siteKind<2&&!([/(^|\.)vvault\.app$/,/(^|\.)beatstars\.com$/][a.siteKind].test(host)))return error('Vérifie le lien ou choisis « Mon site » pour un autre domaine.');
          a.siteUrl=a.siteDraft=url;
        }catch{return error('Colle un lien HTTPS valide vers ta page d’upload.')}
        return finishSetup();
      }
      adjacent(1);
    }
  };
}
