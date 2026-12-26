import {educationalStatus,statusLabel} from './print-view.mjs';
import {projectVisual} from './visuals.mjs';
import {stableTopic,isTopicAnchor} from './anchors.mjs';
export async function renderContent(panel,section,moduleId,lessonId,lang){
 if(!['theory','visual-lab'].includes(section))return;
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const target=el('div');panel.append(target);const placeholder=panel.querySelector('p');
 try{
 if(!/^[A-Za-z0-9_-]+$/.test(moduleId))throw Error('Invalid module');
 const response=await fetch(new URL('./content/'+moduleId+'.json',import.meta.url));if(!response.ok)throw Error('Unavailable');
 const data=await response.json(),l=data[lessonId];if(!l)throw Error('Unavailable');
 if(!target.isConnected)return;placeholder?.remove();
 if(section==='theory'){
 target.append(el('p',l.body[lang]));
 if(l.objectives.length){target.append(el('h4',tr('Objectives','Obiective')));const ul=el('ul');for(const o of l.objectives)ul.append(el('li',o[lang]));target.append(ul);}
 for(const [i,b] of [...l.studySections,...l.examples].entries()){const article=el('article'),h=el('h4',b.title[lang]);if(i<l.studySections.length){const identity=stableTopic(b,lessonId);h.id=identity.id;h.dataset.legacyAnchor=identity.alias;h.tabIndex=-1;}article.append(h,el('p',b.body[lang]));target.append(article);}if(isTopicAnchor(location.hash)){const h=document.getElementById(location.hash.slice(1));if(h&&target.contains(h)){h.focus({preventScroll:true});h.scrollIntoView({block:'start'});}else{const warning=el('p',tr('Topic unavailable. Showing lesson theory.','Subiect indisponibil. Se afișează teoria lecției.'));warning.setAttribute('role','status');target.prepend(warning);}}
 const status=el('p',statusLabel(l,lang));status.dataset.educationalStatus=educationalStatus(l);target.prepend(status);
 }else{
 for(const source of l.visuals){const v=projectVisual(source,lang),f=el('figure');f.dataset.visualId=v.id;const img=el('img');img.alt=v.title;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.svg);img.style.maxWidth='100%';img.style.height='auto';f.append(img,el('figcaption',v.caption));target.append(f);}
 if(!l.visuals.length)target.append(el('p',tr('No static visuals available yet.','Nu există încă materiale vizuale statice.')));
 }
 }catch{if(target.isConnected)target.textContent=tr('Content could not be loaded.','Conținutul nu a putut fi încărcat.');}
}
