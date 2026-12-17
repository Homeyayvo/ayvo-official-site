export const STUDIO_VIDEO = Object.freeze({width:1920,height:1080,fps:30});
export function studioAppearance(value={}) {
  const range=(key,fallback,max)=>Number.isFinite(Number(value[key]))?Math.max(0,Math.min(max,Number(value[key]))):fallback;
  return {intro:['blur','grain','both','none'].includes(value.intro)?value.intro:'blur',corners:range('corners',6,100),intensity:range('intensity',70,100),duration:range('duration',5,20),grain:range('grain',0,100)};
}
export const studioIntroHas=(intro,effect)=>intro===effect||intro==='both';
export function toggleStudioIntro(intro,effect,checked) {
  if(effect==='none')return 'none';
  const blur=effect==='blur'?checked:studioIntroHas(intro,'blur');
  const grain=effect==='grain'?checked:studioIntroHas(intro,'grain');
  return blur&&grain?'both':blur?'blur':grain?'grain':'none';
}
export function studioGrainAmount(seconds,options={}) {
  const settings=studioAppearance(options),base=settings.grain/100;
  return base+(1-base)*(studioIntroHas(settings.intro,'grain')?studioIntroAmount(seconds,settings):0);
}
export function studioIntroAmount(seconds,options={}) {
  const {intro,duration,intensity}=studioAppearance(options);
  if(intro==='none'||duration===0||intensity===0)return 0;
  const t=Math.max(0,Math.min(1,Number(seconds)/duration||0));
  return (1-t*t*(3-2*t))*intensity/100;
}

// A centred square fills the height; non-square artwork is cropped, never stretched.
export function studioCoverGeometry(width,height) {
  if (!(width>0 && height>0)) throw new Error('Cover invalide.');
  const size=Math.min(width,height);
  return {sx:(width-size)/2,sy:(height-size)/2,sw:size,sh:size,dx:420,dy:0,dw:1080,dh:1080};
}
export function studioFilename(title='Ma prod',{bpm,musicalKey}={}) {
  const clean=value=>String(value??'').replace(/[<>:"/\\|?*\x00-\x1f]/g,'-').replace(/[. ]+$/,'').trim();
  const safe=clean(title).slice(0,120)||'Ma prod';
  const tempo=Number(bpm);
  const key=clean(musicalKey).slice(0,40);
  return [safe,Number.isFinite(tempo)&&tempo>0?`${tempo} BPM`:'',key].filter(Boolean).join(', ')+'.mp4';
}
export function studioAudioChoices(items=[]) {
  return items.filter(item=>!item.isPlaceholder&&(item.url||item.storagePath))
    .sort((a,b)=>Number(b.type==='final')-Number(a.type==='final'));
}
