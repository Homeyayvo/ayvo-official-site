const views={
  home:{image:'ayvo-home-20261130.jpg',title:'Encore une<br>« Prod 172 » ?',description:'Plus besoin de fouiller ton disque dur : tes projets en cours t’attendent à l’accueil. Réécoute-les sans ouvrir FL Studio, visualise ta progression et repère la prochaine étape. Moins de recherche, plus de création.',points:['Projets récents et previews à portée de main', 'Un nouveau projet en un clic', 'Ta série de jours pour garder le rythme'],alt:'Accueil AYVO avec les projets récents et leurs previews audio'},
  projects:{image:'ayvo-projects-20261130.jpg',title:'Nous la fais pas.',description:'Tu as beau être organisé, ça finit vite en bordel. Ici, tu ranges tes projets dans tes dossiers et tu retrouves ceux qu’il te reste à finir. Les projets terminés ont leur espace à part : ils n’encombrent plus ta liste. Tu gardes l’essentiel sous les yeux, pour finir une prod ou en lancer une nouvelle.',points:['Dossiers pour organiser tes projets','Projets terminés rangés à part','Le nombre de projets à terminer sous les yeux','Import de tes anciens projets en masse'],alt:'Tous les projets AYVO avec dossiers, previews et compteur de projets à terminer'},
  project:{image:'ayvo-infinity-project-demo.png',title:'Que dire ?',description:'Fini de chercher le bon fichier partout. Retrouve tes starts — loop ou acapella —, tes previews et tes différents exports au même endroit. Suis ta progression et ton temps passé, puis réécoute ta prod sans ouvrir FL Studio.',points:['Ouvre ton projet ou renomme-le : le FLP suit automatiquement','BPM et gamme détectés automatiquement','Partage du projet à un ami en un clic'],alt:'Projet Infinity Dopamine avec ses exports audio et ses objectifs validés'},
  library:{image:'ayvo-library-demo-20261130.jpg',title:'Ça fait du bien, non ?',description:'Tu fermes ton projet, AYVO prépare sa preview audio. Tu exportes ta prod, elle rejoint ta bibliothèque, déjà rangée. Regroupe tes morceaux en packs par style et partage-les par lien, même quand ils ne sont pas encore terminés.',points:['Previews et exports réunis automatiquement','Des packs pour trier tes prods par style','Partage par lien, en cours ou terminées','Écoute sur ton ordinateur et ton téléphone'],alt:'Bibliothèque AYVO avec les packs et la liste des morceaux exportés'},
  studio:{image:'ayvo-studio-demo-20261130.jpg',title:'T’es beatmaker,<br>pas monteur.',description:'Vous nous l’avez demandé, on l’a ajouté. Ta prod exportée est déjà dans AYVO : choisis ton projet et son export, personnalise le rendu et lance la génération en un clic. Tu récupères ton type beat en vidéo, prêt à poster sur YouTube.',points:['Ta cover et ta prod dans une vidéo 1080p','Grain, flou et effets d’apparition au choix','Nom du projet, BPM et gamme dans le nom du fichier','Tes posts YouTube préparés ce mois-ci'],alt:'Studio AYVO avec aperçu de la vidéo, réglages et compteur mensuel de posts YouTube préparés'},
};
const $=selector=>document.querySelector(selector);
const beforeScreens={
 projects:{image:'before-projects-20261130.png',alt:'Avant AYVO : les dossiers de projets dans le Finder'},
 library:{image:'before-library-20261130.png',alt:'Avant AYVO : fichiers audio dans le Finder et envoi par mail'},
 studio:{image:'before-studio-20261130.png',alt:'Avant AYVO : montage de la cover et du morceau dans Premiere Pro'}
};
function setBeforeScene(view){
 const scene=$('.comparison-before'),before=beforeScreens[view];
 $('.comparison').classList.toggle('has-before',Boolean(before));
 for(const selector of ['.comparison-before','.before-label','.after-label','.comparison-handle','.comparison-help'])$(selector).hidden=!before;
 scene.replaceChildren();
 if(before){const image=document.createElement('img');image.src='assets/'+before.image;image.alt=before.alt;image.className='before-screenshot';scene.append(image);}
}
const comparison=$('.comparison');const comparisonHandle=$('.comparison-handle');
function setComparison(value){const amount=Math.max(0,Math.min(100,Math.round(value)));comparison.style.setProperty('--before',amount+'%');comparisonHandle.setAttribute('aria-valuenow',amount);comparisonHandle.setAttribute('aria-valuetext',`${amount} % avant, ${100-amount} % avec AYVO`);}
let comparisonPointer=null;
function moveComparison(event){const rect=comparison.getBoundingClientRect();setComparison((event.clientX-rect.left)/rect.width*100);}
comparisonHandle.addEventListener('pointerdown',event=>{if(event.button!==0)return;comparisonPointer=event.pointerId;comparisonHandle.setPointerCapture(event.pointerId);comparisonHandle.focus({preventScroll:true});moveComparison(event);event.preventDefault();});
comparisonHandle.addEventListener('pointermove',event=>{if(event.pointerId===comparisonPointer)moveComparison(event);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])comparisonHandle.addEventListener(name,()=>{comparisonPointer=null;});
comparisonHandle.addEventListener('keydown',event=>{const current=Number(comparisonHandle.getAttribute('aria-valuenow'));const values={ArrowLeft:current-5,ArrowDown:current-5,ArrowRight:current+5,ArrowUp:current+5,Home:0,End:100};if(event.key in values){event.preventDefault();setComparison(values[event.key]);}});
setBeforeScene('home');
function wireTabs(selector, callback){
 const tabs=[...document.querySelectorAll(selector)];
 function select(tab){tabs.forEach(item=>{item.setAttribute('aria-selected',String(item===tab));item.tabIndex=item===tab?0:-1});callback(tab,tabs.indexOf(tab));}
 tabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>select(tab));
  tab.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;if(event.key==='Home')next=0;if(event.key==='End')next=tabs.length-1;if(next!==undefined){event.preventDefault();select(tabs[next]);tabs[next].focus();}});
 });
}
function animateView(element){element.classList.remove('view-enter');void element.offsetWidth;element.classList.add('view-enter')}
wireTabs('[data-view]',(tab,index)=>{
 setBeforeScene(tab.dataset.view);setComparison(10);
 const isProject=tab.dataset.view==='project';$('#creative-panel .screenshot-button').hidden=isProject;$('.project-tour').hidden=!isProject;$('.project-scroll').scrollTop=0;
 const item=views[tab.dataset.view];$('#creative-image').src='assets/'+item.image;$('#creative-image').alt=item.alt;
 $('#creative-title').innerHTML=item.title;$('#creative-description').textContent=item.description;$('#creative-number').textContent=`0${index+1} / 0${Object.keys(views).length}`;
 $('#creative-points').replaceChildren(...item.points.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
 $('#creative-panel').setAttribute('aria-labelledby',tab.id);$('#creative-panel .screenshot-button').dataset.zoom='assets/'+item.image;$('#creative-panel .screenshot-button').setAttribute('aria-label','Agrandir : '+tab.textContent);animateView($('#creative-panel'));
});
const lightbox=$('.lightbox');let lastFocus;
document.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>{lastFocus=button;lightbox.querySelector('img').hidden=false;$('.lightbox-project').hidden=true;lightbox.classList.remove('is-project');lightbox.querySelector('img').src=button.dataset.zoom;lightbox.querySelector('img').alt=button.querySelector('img').alt;lightbox.showModal();document.body.style.overflow='hidden';}));
document.querySelector('[data-project-expand]').addEventListener('click',event=>{lastFocus=event.currentTarget;lightbox.querySelector('img').hidden=true;$('.lightbox-project').hidden=false;lightbox.classList.add('is-project');lightbox.showModal();document.body.style.overflow='hidden';$('.lightbox-project').scrollTop=0;$('.lightbox-project').focus();});
$('.lightbox-close').addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('click',event=>{if(event.target===lightbox){const box=lightbox.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)lightbox.close();}});
lightbox.addEventListener('close',()=>{document.body.style.overflow='';lastFocus?.focus({preventScroll:true});});
$('#year').textContent=new Date().getFullYear();
if('IntersectionObserver'in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.07});
 document.querySelectorAll('.section-heading,.workflow article,.exports-copy,.organization-title,.organization-items article,.social-grid article,.progress-grid>article,.style-feature,.platform').forEach(element=>{element.classList.add('reveal');observer.observe(element)});
}
// No account access, analytics, forms or uploads in this local preview.

// Account for wrapping text on phones so anchor links stay below the trial banner.
const stickyOffer=document.querySelector('.launch-banner');
function updateStickyOffsets(){
 document.documentElement.style.setProperty('--trial-banner-height',`${stickyOffer.getBoundingClientRect().height}px`);
}
updateStickyOffsets();
if('ResizeObserver' in window){const stickyObserver=new ResizeObserver(updateStickyOffsets);stickyObserver.observe(stickyOffer);}
else window.addEventListener('resize',updateStickyOffsets);

const contactDialog=document.querySelector('.contact-dialog');
let contactTrigger;
document.querySelectorAll('[data-contact-choice]').forEach(link=>link.addEventListener('click',event=>{
 if(typeof contactDialog?.showModal!=='function')return;
 event.preventDefault();contactTrigger=link;contactDialog.showModal();
}));
contactDialog.querySelector('.contact-close').addEventListener('click',()=>contactDialog.close());
contactDialog.addEventListener('click',event=>{
 if(event.target!==contactDialog)return;
 const box=contactDialog.getBoundingClientRect();
 if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)contactDialog.close();
});
contactDialog.addEventListener('close',()=>contactTrigger?.focus({preventScroll:true}));
