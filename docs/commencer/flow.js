// Stable IDs separate stored choices from their wording and position.
export const branches = {
  inspiration: {
    name:'Je manque souvent d’inspiration.', icon:'bulb',
    title:'Que fais-tu généralement lorsque tu manques d’inspiration ?',
    options:['Je ferme mon logiciel.','Je cherche des samples ou des loops.','Je regarde des vidéos.','Je commence une nouvelle prod sans idée précise.'],
    features:['challenge','ideas','presets'],
    advice:['Avant de fermer, donne-toi une règle pour les huit prochaines mesures.','Pars de la première loop qui te plaît et impose-toi trois sons maximum.','Note une seule idée de la vidéo, puis essaie-la sur une prod.','Donne un cadre à ton prochain départ. Une mélodie, une basse et dix minutes.'],
    detail:'Garde tes idées dans AYVO et lance un défi créatif avec un ami. Les parties publiques et l’aventure solo sont en préparation.'
  },
  regularity: {
    name:'Je ne suis pas assez régulier.',icon:'calendar',
    title:'Qu’est-ce qui t’empêche de composer plus régulièrement ?',
    options:['Le manque de temps.','Le manque de motivation.','Les distractions.','L’absence d’objectifs précis.'],
    features:['sessions','streak','presets'],
    advice:['Réserve un créneau court. Même vingt minutes suffisent pour reprendre une mélodie.','Commence par une petite tâche que tu peux cocher aujourd’hui.','Fixe une tâche avant d’ouvrir ton logiciel, puis garde-la sous les yeux.','Choisis une étape simple à finir avant ta prochaine pause.'],
    detail:'Retrouve la durée de tes sessions et suis ta série de jours de création.'
  },
  organization: {
    name:'Mes projets sont mal organisés.',icon:'folder',
    title:'Combien de projets sont actuellement dispersés sur ton ordinateur ?',
    options:['Moins de 20.','Entre 20 et 100.','Entre 100 et 300.','Plus de 300.','Je n’en ai aucune idée.'],
    features:['projects','library','phone'],
    advice:['Rassemble tes projets avant que le dossier ne déborde.','Commence par le dossier que tu ouvres le plus souvent.','Rassemble tes morceaux par lots, en commençant par les plus récents.','Commence par les projets de cette année. Les archives peuvent attendre.','Commence par tes dernières sessions, tu feras le tri au fil des écoutes.'],
    detail:'Retrouve tes projets en cours au même endroit, tes morceaux finis dans la bibliothèque et tes écoutes sur téléphone.'
  },
  time: {
    name:'Je perds trop de temps sur des tâches répétitives.',icon:'clock',
    title:'Quelles tâches aimerais-tu ne plus avoir à faire manuellement ?',
    options:['Retrouver mes projets.','Exporter mes loops.','Exporter mes stems.','Organiser mes fichiers.','Retrouver mes anciennes idées.'],
    features:['projects','preview','ideas'],
    advice:['Retrouve tes projets récents dès l’accueil.','Loop Exporter est encore en test. Il prépare le mix et les mélodies isolées à partir d’un projet FL Studio.','L’export automatique des stems est à l’étude. Pour le moment, tu peux conserver plusieurs versions audio d’une prod.','Chaque projet a son dossier local et tes morceaux finis rejoignent ta bibliothèque.','Garde tes notes et tes idées audio au même endroit pour les retrouver au bon moment.'],
    detail:'Sur FL Studio, AYVO peut préparer ta preview à la fermeture du projet.'
  },
  finish: {
    name:'J’ai du mal à terminer mes prods.',icon:'check',
    title:'Combien de tes projets restent généralement inachevés ?',
    options:['Presque aucun.','Environ un sur deux.','La majorité.','Presque tous.'],
    features:['progress','presets','phone'],
    advice:['Garde une dernière étape claire pour les morceaux qui traînent.','Pour ta prochaine session, reprends une prod sur deux avant d’en créer une autre.','Choisis une seule prod à terminer cette semaine.','Reprends une boucle que tu aimes et commence par poser sa structure.'],
    detail:'Ta barre de progression te montre les prods qui sont à deux doigts d’être finies.'
  },
  sales: {
    name:'J’ai du mal à vendre ma musique.',icon:'disc',
    title:'As-tu déjà vendu des prods ?',
    options:['Jamais.','Quelques fois.','Régulièrement.','C’est déjà une source de revenus.'],
    features:['library','share','studio'],
    advice:['Commence par choisir trois morceaux qui te ressemblent.','Garde sous la main une sélection pour chaque style qu’on te demande.','Prépare un pack par artiste pour tes prochains envois.','Organise tes nouvelles sorties et tes envois au même endroit.'],
    detail:'Classe ton catalogue par style, partage un pack par lien et prépare tes publications dans Studio.'
  }
};

export const questions = {
  experience:{title:'Depuis combien de temps fais-tu du beatmaking ?',options:['Je débute.','Moins d’un an.','Entre 1 et 3 ans.','Entre 3 et 5 ans.','Plus de 5 ans.']},
  software:{title:'Quel logiciel utilises-tu pour composer ?',options:['FL Studio','Ableton Live','Logic Pro','Studio One','Autre']},
  habits:{title:'Combien de prods réalises-tu en moyenne chaque semaine ?',options:['Moins d’une.','Entre 1 et 3.','Entre 4 et 7.','Plus de 7.','Ça dépend vraiment des semaines.']},
  ambition:{title:'Où aimerais-tu être dans un an ?',options:['Être un meilleur beatmaker.','Composer plus régulièrement.','Vendre mes premières prods.','Travailler avec des artistes.','Vivre de ma musique.','Prendre davantage de plaisir à composer.']},
  hours:{title:'Combien de temps aimerais-tu consacrer à ta musique chaque semaine ?', options:['1 à 3 heures.','3 à 5 heures.','5 à 10 heures.','10 à 20 heures.','Plus de 20 heures.']},
  ...branches
};
export const audioPresets=[
  {id:'export-loop',name:'Loop exportée',type:'version'},
  {id:'raw',name:'Sans mix',type:'version'},
  {id:'loop',name:'Loop',type:'starter'},
  {id:'acapella',name:'Acapella',type:'starter'},
];
export const objectives=['Mélodies','Drums','Structure','Mix','Mastering'];
export const initial=()=>({step:'welcome',answers:{difficulties:[],ambition:[],presets:[]}});
export const inDevelopment=a=>a.software!==undefined&&a.software!==0;
export const multiple=id=>id==='ambition'||id==='time';
export const choices=(a,id)=>Array.isArray(a[id])?a[id]:Number.isInteger(a[id])?[a[id]]:[];
const ambitions=a=>choices(a,'ambition');
export function route(a){
  if(inDevelopment(a))return ['welcome','firstName','experience','software','waitlist'];
  const paths=a.difficulties.slice(0,2);
  return ['welcome','firstName','experience','software','habits','difficulties',
    ...paths,'advice','ambition','hours','objectives','presets','template','visuals',
    ...(a.skipYouTube?[]:['postText']),'upload','flame','profile','prepare','summary'];
}
export function update(a,key,value){
  if(a[key]===value)return;
  a[key]=value;
  if(key==='difficulties'){
    for(const id of Object.keys(branches))if(!value.slice(0,2).includes(id))delete a[id];
  }
  if(key==='plan')delete a.download;
}
const features={
  challenge:['Défis créatifs','bulb','Invite un ami et composez à partir de la même contrainte.'],
  ideas:['Idées','bulb','Note une mélodie ou une référence avant de perdre le fil.'],
  presets:['Préréglages','wave','Retrouve les mêmes pistes audio dès que tu crées une prod.'],
  sessions:['Sessions','clock','Repère les créneaux où tu arrives vraiment à composer.'],
  streak:['Série de jours','calendar','Suis les jours où tu crées, même pendant les semaines chargées.'],
  projects:['Tous les projets','folder','Garde les prods à finir en vue, les autres sont rangées à part.'],
  library:['Bibliothèque','disc','Classe tes morceaux finis par style pour les retrouver en quelques secondes.'],
  phone:['Écoute mobile','phone','Réécoute tes prods en cours sur ton téléphone, même quand ton ordi est éteint.'],
  preview:['Preview automatique','wave','Ferme ton projet FL Studio et retrouve son aperçu audio dans AYVO.'],
  progress:['Progression','progress','Repère les morceaux les plus avancés pour choisir lequel finir.'],
  share:['Liens d’écoute','share','Envoie une sélection à un artiste avec un seul lien.'],
  studio:['Studio','wave','Prépare ta vidéo YouTube avec la cover et le dernier export de ta prod.'],
  versions:['Versions audio','wave','Regroupe tes exports et compare les différents mix de ton morceau.']
};
export function recommendations(a){
  const [main,other,third]=a.difficulties;
  const tasks=choices(a,'time').map(i=>['projects',a.software===0?'preview':'versions','versions','library','ideas'][i]);
  const preferred=id=>id==='time'?tasks[0]||'projects':branches[id].features[0];
  const priority=[preferred(main),other&&preferred(other),third&&preferred(third),...tasks.slice(1)];
  const targets=ambitions(a).map(i=>['progress','sessions','share','share','studio','challenge'][i]);
  const ids=[...new Set([...priority,...targets,...branches[main].features,'presets','phone','library'])];
  return ids.filter(id=>id&&(id!=='preview'||a.software===0)).slice(0,3).map(id=>{
    const [title,icon,copy]=features[id];
    let detail=copy;
    if(id==='sessions'&&a.regularity===0)detail='Même une session de 20 minutes compte dans ton temps de création.';
    if(id==='projects'&&a.organization>=2)detail='Reprends tes anciens projets par lots et sépare les prods terminées.';
    if(id==='presets'&&a.experience===0)detail='Choisis tes pistes une fois pour les retrouver dans les prochains projets.';
    return {id,title,icon,detail};
  });
}
export function profile(a){
  const label=id=>questions[id].options[a[id]];
  return {version:1,firstName:a.firstName.trim(),artistName:a.artist.trim(),photo:a.photo||null,
    experience:label('experience'),software:label('software'),weeklyProduction:label('habits'),
    difficulties:a.difficulties.map((id,i)=>{
      const answers=i<2?choices(a,id).map(n=>questions[id].options[n]):[];
      return {id,primary:i===0,label:branches[id].name,answer:answers[0]??null,answers};
    }),
    ambition:questions.ambition.options[ambitions(a)[0]],ambitions:ambitions(a).map(i=>questions.ambition.options[i]),
    weeklyTime:label('hours'),presetObjectives:a.objectives||[],
    presetExports:a.presets.map(id=>[...audioPresets,...(a.extraAudio||[])].find(p=>p.id===id)).filter(Boolean),
    defaultTemplate:a.template||null,publicationPreferences:a.skipYouTube?null:a.publicationPreferences||null,
    siteUrl:a.siteUrl||'',streakDays:a.flame?1:0,recommendations:recommendations(a)};
}
