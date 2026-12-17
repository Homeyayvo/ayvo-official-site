import {studioAppearance} from './studio-video-model.js';
export const PUBLICATION_PLATFORMS = ['youtube','soundcloud'];
export const DEFAULT_TITLE = '(titre)';
export const DEFAULT_DESCRIPTION = '(titre)\n\nBPM : (BPM)\nClé : (clé)\n\n';
export function publicationPreferences(value={}) {
  const description=id=>typeof value[id]?.description==='string'?value[id].description:DEFAULT_DESCRIPTION;
  return {configured:value.configured===true,platforms:PUBLICATION_PLATFORMS.filter(id=>Array.isArray(value.platforms)?value.platforms.includes(id):id==='youtube'),youtube:{title:typeof value.youtube?.title==='string'?value.youtube.title:DEFAULT_TITLE,description:description('youtube'),...(value.youtube?.appearance?{appearance:studioAppearance(value.youtube.appearance)}:{})},soundcloud:{description:description('soundcloud')}};
}
export function renderPublicationDescription(template,project={}) {
  const bpm=Number(project.bpm);
  const values={nom:String(project.projectTitle??project.title??'').trim(),titre:String(project.title||'').trim(),bpm:Number.isFinite(bpm)&&bpm>0?String(bpm):'',gamme:String(project.musicalKey||'').trim()};
  const missing=new Set(),unknown=new Set();
  const text=String(template).replace(/\{([^{}]+)\}|\((BPM|clé|cle|gamme|titre|nom)\)/gi,(token,legacy,parenthesized)=>{
    const raw=legacy||parenthesized;let name=raw.toLowerCase();if(name==='clé'||name==='cle')name='gamme';
    if(!Object.hasOwn(values,name)){unknown.add(name);return token;}
    if(!values[name])missing.add(name);
    return values[name];
  });
  return {text,missing:[...missing],unknown:[...unknown]};
}
export function renderPublicationTitle(template=DEFAULT_TITLE,project={}) {return renderPublicationDescription(template,project).text;}
export const publicationPreferencesKey=owner=>`ayvo.publication.preferences.v1:${owner}`;
export function readPublicationPreferences(storage,owner) {
  if(!owner)return publicationPreferences();
  try{return publicationPreferences(JSON.parse(storage.getItem(publicationPreferencesKey(owner))||'{}'));}catch{return publicationPreferences();}
}
export function savePublicationPreferences(storage,owner,preferences) {
  if(!owner)throw Error('Reconnecte-toi pour enregistrer tes réglages.');
  const value=publicationPreferences({...preferences,configured:true});
  storage.setItem(publicationPreferencesKey(owner),JSON.stringify(value));return value;
}
export function publicationSchedule(mode,localDate,now=Date.now()) {
  if(mode==='now')return {publishAt:null};
  if(mode!=='later'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(localDate||''))throw Error('Choisis une date et une heure.');
  const [year,month,day,hour,minute]=localDate.split(/[-T:]/).map(Number);
  const date=new Date(year,month-1,day,hour,minute);
  if(date.getFullYear()!==year||date.getMonth()!==month-1||date.getDate()!==day||date.getHours()!==hour||date.getMinutes()!==minute)throw Error('Cette heure n’existe pas dans ton fuseau horaire.');
  if(date.getTime()<=now)throw Error('Choisis une heure dans le futur.');
  return {publishAt:date.toISOString()};
}

export function readPublicationAppearance(storage,owner,prefs=readPublicationPreferences(storage,owner)){
  if(prefs.youtube.appearance)return studioAppearance(prefs.youtube.appearance);
  try{return studioAppearance(JSON.parse(storage.getItem(`ayvo.studio.appearance.v1:${owner}`)||'{}'));}catch{return studioAppearance();}
}
