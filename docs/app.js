const views={
  home:{image:'ayvo-home-20261130.jpg',title:'Alors, on reprend<br>laquelle ?',description:'Écoute un bout de tes projets récents sans ouvrir FL Studio. Tu retrouves celui qui te donne envie, et tu repars dessus.',points:['Projets récents et previews à portée de main', 'Un nouveau projet en un clic', 'Ta série de jours pour garder le rythme'],alt:'Accueil AYVO avec les projets récents et leurs previews audio'},
  projects:{image:'ayvo-projects-20261130.jpg',title:'Quelques prods<br>à terminer.',description:'Range tes projets dans tes dossiers, écoute leurs previews et choisis celui que tu vas finir. En haut, tu vois combien il t’en reste.',points:['Tes projets en cours au même endroit','Dossiers pour retrouver tes idées','Le nombre de projets à terminer sous les yeux'],alt:'Tous les projets AYVO avec dossiers, previews et compteur de projets à terminer'},
  project:{image:'ayvo-infinity-project-demo.png',title:'Tout ce qu’il faut<br>pour cette prod.',description:'Le fichier FL, la preview, les objectifs : tu retrouves tout dans la fiche du projet. Tu sais ce que tu as fait et ce qu’il reste à faire.',points:['Fichier FL Studio lié au projet','Preview, BPM et tonalité au même endroit','Objectifs et progression du morceau'],alt:'Projet Infinity Dopamine avec ses exports audio et ses objectifs validés'},
  library:{image:'ayvo-library-demo-20261130.jpg',title:'Celle-là est finie.<br>On la réécoute ?',description:'Tes exports et tes previews se retrouvent dans la bibliothèque. Tu peux les écouter sur ton ordinateur ou ton téléphone, et ranger tes morceaux en packs.',points:['Previews et morceaux exportés','Packs et rangement personnalisés','Le nombre de prods ajoutées ce mois-ci'],alt:'Bibliothèque AYVO avec les packs et la liste des morceaux exportés'},
  studio:{image:'ayvo-studio-demo-20261130.jpg',title:'Ta prod, prête<br>pour YouTube.',description:'Ta cover, ton morceau, et tu génères ta vidéo. Tu la télécharges pour la publier sur YouTube, sans passer par un logiciel de montage.',points:['Vidéo 1080p avec ta cover et ton audio','Flou, grain et coins arrondis au choix','Tes posts YouTube préparés ce mois-ci'],alt:'Studio AYVO avec aperçu de la vidéo, réglages et compteur mensuel de posts YouTube préparés'},
};
const $=selector=>document.querySelector(selector);
// Illustrative before scenes; replace these with supplied screenshots when available.
const beforeFiles={
 home:['projet_07.flp','nouvelle idée.flp','prods à trier','mix_final.wav','projet_07_v2.flp','exports','idée piano.flp','test_03.flp','ancienne version','mix_final_2.wav','à finir','cover.png'],
 projects:['Projets 2024','Projets 2025','Nouveau dossier','À terminer','À terminer 2','anciens projets','Tests','Exports'],
 project:['ma_prod.flp','ma_prod_v2.flp','ma_prod_final.flp','export.wav','export_final_2.wav','loop.mp3','cover.png','notes.txt'],
 library:['prod_01.wav','prod_02.mp3','prod_02_final.wav','prod_03.wav','prod_04.mp3','prod_04_v2.wav']
};
const filesMarkup=names=>names.map(name=>`<div class="before-file"><i class="${name.includes('.')?'file-icon':'folder-icon'}"></i><span>${name}</span></div>`).join('');
const windowBar=title=>`<header class="before-windowbar"><i></i><i></i><i></i><strong>${title}</strong></header>`;
function setBeforeScene(view){
 const scene=$('.comparison-before');
 let content;
 if(view==='home')content=`<div class="before-desktop"><div class="before-menubar">Finder <span>Fichier　Édition　Présentation</span></div><div class="desktop-files">${filesMarkup(beforeFiles.home)}</div><div class="desktop-dock">▣　▤　♫　▧　▣　▤</div></div>`;
 else if(view==='studio')content=`<div class="before-editor">${windowBar('Montage vidéo')}<div class="editor-workspace"><aside><b>Médias du projet</b><div class="editor-media">▧<small>cover.png</small></div><div class="editor-media">♫<small>prod_final.wav</small></div></aside><div class="editor-monitor"><div class="editor-cover">COVER</div></div><aside><b>Effets</b><p>Flou</p><p>Grain</p><p>Réglages de l’image</p><p>Paramètres d’export</p></aside></div><div class="editor-timeline"><div>00:00　　00:30　　01:00　　01:30　　02:00</div><p>V1 <span>cover.png</span></p><p>A1 <span>prod_final.wav　∿∿∿∿∿∿∿∿∿∿∿</span></p></div></div>`;
 else content=`<div class="before-finder">${windowBar(view==='project'?'Ma prod':view==='library'?'Exports audio':'Mes projets')}<div class="finder-body"><aside>Favoris<br><br>Bureau<br>Documents<br>Téléchargements<br>Musique</aside><div class="finder-files">${filesMarkup(beforeFiles[view])}</div></div>${view==='library'?`<div class="before-mail">${windowBar('Nouveau message')}<p>À : moi-même</p><p>Objet : Prods à écouter</p><div>♫ prod_final.wav<br><small>Pièce jointe</small></div></div>`:''}</div>`;
 scene.innerHTML=content+'<span class="before-illustration">Illustration</span>';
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
