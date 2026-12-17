export const HOMEY_STUDIO_URL='https://homeyofficiel.com/studio?espace=prods';
export const sitePreferenceKey=owner=>`ayvo.studio.site.v1:${owner}`;
export function siteUrl(value){
  const text=String(value||'').trim();
  const url=new URL(/^[a-z][a-z\d+.-]*:/i.test(text)?text:`https://${text}`);
  if(url.protocol!=='https:'||url.username||url.password||url.href.length>8192||!url.hostname.includes('.')||/^(localhost|127\.|0\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(url.hostname)||url.hostname.endsWith('.local'))throw Error('Indique le lien HTTPS de ta page de publication.');
  return url.href;
}
export function readSiteUrl(storage,owner){try{return siteUrl(storage.getItem(sitePreferenceKey(owner))||'');}catch{return '';}}
export function saveSiteUrl(storage,owner,value){if(!owner)throw Error('Connecte-toi à AYVO.');const url=siteUrl(value);storage.setItem(sitePreferenceKey(owner),url);return url;}
export function siteAudioName(project,audio){return audio.filename||`${project.title||'Ma prod'} — ${audio.name||'Audio'}`;}

export function siteViewportBounds(rect,width,height,clip=null){
 const left=Math.max(0,rect.left,clip?.left??0),top=Math.max(0,rect.top,clip?.top??0);
 const right=Math.min(width,rect.right,clip?.right??width),bottom=Math.min(height,rect.bottom,clip?.bottom??height);
 return {x:left,y:top,width:Math.max(0,right-left),height:Math.max(0,bottom-top)};
}
