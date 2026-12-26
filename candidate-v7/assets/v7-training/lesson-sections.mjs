import {renderTools} from './tools-view.mjs';
import {renderAdaptive} from './adaptive-view.mjs';
import {isTopicAnchor} from './anchors.mjs';


import {renderRevision} from './revision.mjs';
import {renderActivities} from './assessment.mjs';
import {renderContent} from './content-view.mjs';
import {card} from '../v7-design/cards.mjs';
import {attachGrid} from '../v7-design/grid.mjs';
export const lessonSections=Object.freeze([
 ['theory','Theory','Teorie'],['visual-lab','Visual Lab','Laborator vizual'],['exercises','Exercises','Exerciții'],['assessment','Assessment','Evaluare'],['revision','Revision','Recapitulare'],['references','References','Referințe']
].map(([id,en,ro])=>Object.freeze({id,en,ro})));
export function resolveSection(hash){return lessonSections.find(s=>'#'+s.id===hash||(s.id==='theory'&&isTopicAnchor(hash)))??null;}
export function renderLessonSections(parent,lang,moduleId,lessonId){
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,grid=document.createElement('nav');grid.id='lesson-sections';grid.className='grid lesson-section-grid';grid.setAttribute('aria-label',tr('Lesson contents','Cuprinsul lecției'));
 const title=document.createElement('h3');title.textContent=tr('Lesson contents','Cuprinsul lecției');parent.append(title,grid);
 const panel=document.createElement('div');panel.id='lesson-section-panel';panel.className='lesson-reading-panel';
 const practiceSession=new Map(),actions=document.createElement('div'),resetPractice=document.createElement('button');actions.className='lesson-practice-actions';resetPractice.type='button';resetPractice.textContent=tr('Clear temporary practice','Șterge practica temporară');actions.append(resetPractice);parent.append(actions,panel);
 const query=location.search;let generation=0,focusEpoch=0,ready=Promise.resolve();
 for(const s of lessonSections){const a=card({family:2,title:s[lang],href:'#'+s.id,ro});a.dataset.section=s.id;grid.append(a);a.addEventListener('click',()=>{if(location.hash==='#'+s.id)navigate();});}
 attachGrid(grid);
 function mount(){const current=++generation;delete panel.dataset.ready;panel.replaceChildren();const tasks=[];
  for(const s of lessonSections){const part=document.createElement('section'),h=document.createElement('h3'),p=document.createElement('p');part.className='reading-part';h.id=s.id;h.tabIndex=-1;h.textContent=s[lang];part.setAttribute('aria-labelledby',h.id);p.textContent=tr('Content integration is pending for this section.','Integrarea conținutului acestei secțiuni este în așteptare.');part.append(h,p);panel.append(part);tasks.push(renderContent(part,s.id,moduleId,lessonId,lang),renderActivities(part,s.id,lessonId,lang,practiceSession),renderRevision(part,s.id,lessonId,lang),renderTools(part,s.id,lessonId,lang,practiceSession),renderAdaptive(part,s.id,lessonId,lang,practiceSession));}
  ready=Promise.all(tasks).then(()=>{if(generation===current&&panel.isConnected)panel.dataset.ready='true';});
 }
 function navigate(){const epoch=++focusEpoch,hash=location.hash,current=generation;if(location.search!==query)return;const selected=resolveSection(hash);
  for(const a of grid.children){if(a.dataset.section===selected?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
  if(!selected)return;
  const target=()=>{const h=document.getElementById(hash.slice(1));return h&&panel.contains(h)&&h.matches('h3,h4')?h:null;};
  const valid=()=>epoch===focusEpoch&&current===generation&&location.hash===hash&&location.search===query&&panel.isConnected;
  const focus=h=>{h.focus({preventScroll:true});h.scrollIntoView({block:'start'});};
  const initial=target();if(initial)focus(initial);const active=document.activeElement;
  // Do not steal focus if the user moved on while content was loading.
  if(!panel.dataset.ready)ready.then(()=>{if(valid()&&document.activeElement===active){const h=target();if(h)focus(h);}});
 }
 resetPractice.onclick=()=>{++focusEpoch;practiceSession.clear();mount();};
 window.addEventListener('pagehide',()=>{++generation;++focusEpoch;practiceSession.clear();panel.replaceChildren();delete panel.dataset.ready;});
 window.addEventListener('pageshow',e=>{if(e.persisted){mount();navigate();}});
 window.addEventListener('hashchange',navigate);window.addEventListener('cnc-anchor-normalized',navigate);mount();navigate();
}

// Isolated review projection; never fetch legacy lesson data.
export function renderReviewSections(doc,article,p){for(const {id} of lessonSections){const section=doc.createElement('section');section.dataset.section=id;const heading=doc.createElement('h2');heading.textContent=lessonSections.find(s=>s.id===id)[p.lang];section.append(heading);for(const x of p.sections[id]){for(const k of ['title','body','question','answer'])if(x[k]!==undefined){const n=doc.createElement('p');n.textContent=x[k];section.append(n);}if(id==='assessment'){const n=doc.createElement('p');n.textContent=String(x.required)+' / '+x.evidenceType;section.append(n);}}article.append(section);}}
