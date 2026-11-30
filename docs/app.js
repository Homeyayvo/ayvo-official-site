const views={
  home:{image:'ayvo-home-20261130.jpg',title:'Alors, on reprend<br>laquelle ?',description:'Écoute un bout de tes projets récents sans ouvrir FL Studio. Tu retrouves celui qui te donne envie, et tu repars dessus.',points:['Projets récents et previews à portée de main', 'Un nouveau projet en un clic', 'Ta série de jours pour garder le rythme'],alt:'Accueil AYVO avec les projets récents et leurs previews audio'},
  projects:{image:'ayvo-projects-20261130.jpg',title:'Quelques prods<br>à terminer.',description:'Range tes projets dans tes dossiers, écoute leurs previews et choisis celui que tu vas finir. En haut, tu vois combien il t’en reste.',points:['Tes projets en cours au même endroit','Dossiers pour retrouver tes idées','Le nombre de projets à terminer sous les yeux'],alt:'Tous les projets AYVO avec dossiers, previews et compteur de projets à terminer'},
  project:{image:'ayvo-infinity-project-demo.png',title:'Tout ce qu’il faut<br>pour cette prod.',description:'Le fichier FL, la preview, les objectifs : tu retrouves tout dans la fiche du projet. Tu sais ce que tu as fait et ce qu’il reste à faire.',points:['Fichier FL Studio lié au projet','Preview, BPM et tonalité au même endroit','Objectifs et progression du morceau'],alt:'Projet Infinity Dopamine avec ses exports audio et ses objectifs validés'},
  library:{image:'ayvo-library-demo-20261130.jpg',title:'Celle-là est finie.<br>On la réécoute ?',description:'Tes exports et tes previews se retrouvent dans la bibliothèque. Tu peux les écouter sur ton ordinateur ou ton téléphone, et ranger tes morceaux en packs.',points:['Previews et morceaux exportés','Packs et rangement personnalisés','Le nombre de prods ajoutées ce mois-ci'],alt:'Bibliothèque AYVO avec les packs et la liste des morceaux exportés'},
  studio:{image:'ayvo-studio-demo-20261130.jpg',title:'Ta prod, prête<br>pour YouTube.',description:'Ta cover, ton morceau, et tu génères ta vidéo. Tu la télécharges pour la publier sur YouTube, sans passer par un logiciel de montage.',points:['Vidéo 1080p avec ta cover et ton audio','Flou, grain et coins arrondis au choix','Tes posts YouTube préparés ce mois-ci'],alt:'Studio AYVO avec aperçu de la vidéo, réglages et compteur mensuel de posts YouTube préparés'},
};
const modes={
  rush:{image:'rush.png',name:'RUSH',duration:'15 MINUTES · CHACUN SA PROD',title:'15 minutes.<br>On lance le chrono ?',description:'Tu pars de zéro et tu as quinze minutes pour faire une prod. Oui, il va falloir choisir ton kick un peu plus vite.',rule:'À la fin du chrono, place aux exports et à l’écoute.',alt:'La salle Rush : un atelier musical avec des chronos rouges au mur'},
  relay:{image:'relay.png',name:'RELAIS',duration:'10 MIN + 1 MIN D’ÉCHANGE + 10 MIN',title:'Passe-moi ta loop.<br>Je te passe la mienne.',description:'Tu fais une mélodie, ton binôme aussi. Vous échangez vos loops, puis chacun termine la prod de son côté. On écoute les deux à la fin.',rule:'10 minutes chacun, un échange, puis 10 minutes pour la suite.',alt:'La salle Relais : un studio chaleureux en argile, pensé pour les binômes'},
  vision:{image:'vision.png',name:'VISION',duration:'25 MINUTES · UNE IMAGE POUR INSPIRATION',title:'Tu vois quoi<br>comme prod, là ?',description:'Tout le monde reçoit la même image. Tu as 25 minutes pour faire une prod qui te fait penser à cette ambiance. Après, on compare vos interprétations.',rule:'Même image, prods différentes.',alt:'La salle Vision : un cinéma musical avec fauteuils rouges et grand écran'},
  mute:{image:'mute.png',name:'MUTE',duration:'20 MINUTES · COMPOSE SANS ÉCOUTER',title:'Fais une prod.<br>Sans l’entendre.',description:'Tu coupes le master et tu composes pendant vingt minutes sans écouter. Le résultat ? Tu le découvriras avec les autres.',rule:'On ne promet rien pour le mix.',alt:'La salle Mute : un studio en argile avec enceintes scotchées et matériel abîmé'}
};
const $=selector=>document.querySelector(selector);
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
 const isProject=tab.dataset.view==='project';$('#creative-panel .screenshot-button').hidden=isProject;$('.project-tour').hidden=!isProject;$('.project-scroll').scrollTop=0;
 const item=views[tab.dataset.view];$('#creative-image').src='assets/'+item.image;$('#creative-image').alt=item.alt;
 $('#creative-title').innerHTML=item.title;$('#creative-description').textContent=item.description;$('#creative-number').textContent=`0${index+1} / 0${Object.keys(views).length}`;
 $('#creative-points').replaceChildren(...item.points.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
 $('#creative-panel').setAttribute('aria-labelledby',tab.id);$('#creative-panel .screenshot-button').dataset.zoom='assets/'+item.image;$('#creative-panel .screenshot-button').setAttribute('aria-label','Agrandir : '+tab.textContent);animateView($('#creative-panel'));
});
wireTabs('[data-mode]',tab=>{
 const item=modes[tab.dataset.mode];$('#mode-image').src='assets/'+item.image;$('#mode-image').alt=item.alt;$('#mode-title').innerHTML=item.title;$('#mode-duration').textContent=item.duration;$('#mode-description').textContent=item.description;$('#mode-rule').textContent=item.rule;$('#mode-watermark').textContent=item.name;$('#mode-panel').setAttribute('aria-labelledby',tab.id);animateView($('.mode-copy'));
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

// Account for wrapping text on phones so anchor links stay below both bars.
const stickyNavigation=document.querySelector('.site-header'),stickyOffer=document.querySelector('.launch-banner');
function updateStickyOffsets(){
 document.documentElement.style.setProperty('--site-header-height',`${stickyNavigation.getBoundingClientRect().height}px`);
 document.documentElement.style.setProperty('--trial-banner-height',`${stickyOffer.getBoundingClientRect().height}px`);
}
updateStickyOffsets();
if('ResizeObserver' in window){const stickyObserver=new ResizeObserver(updateStickyOffsets);stickyObserver.observe(stickyNavigation);stickyObserver.observe(stickyOffer);}
else window.addEventListener('resize',updateStickyOffsets);
