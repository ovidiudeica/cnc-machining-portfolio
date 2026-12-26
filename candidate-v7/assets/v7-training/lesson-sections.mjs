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
export const readingModes=Object.freeze(['compact','section','full']);
export function resolveReadingMode(value){return readingModes.includes(value)?value:'compact';}
export function renderLessonSections(parent,lang,moduleId,lessonId){
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,grid=document.createElement('div');grid.id='lesson-sections';grid.className='grid lesson-section-grid';
 const controls=document.createElement('div');controls.className='reading-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label',tr('Reading mode','Mod de lectură'));parent.append(controls,grid);
 const panel=document.createElement('section');panel.id='lesson-section-panel';panel.className='lesson-reading-panel';parent.append(panel);
 const practiceSession=new Map();
 const resetPractice=document.createElement('button');resetPractice.type='button';resetPractice.textContent=tr('Clear temporary practice','Șterge practica temporară');resetPractice.onclick=()=>{practiceSession.clear();update();};const actions=document.createElement('div');actions.className='lesson-practice-actions';actions.append(resetPractice);
 window.addEventListener('pagehide',()=>{practiceSession.clear();panel.replaceChildren();});window.addEventListener('pageshow',e=>{if(e.persisted)update();});
 let mode=resolveReadingMode(new URLSearchParams(location.search).get('mode'));
 const buttons=new Map();for(const [id,en,rom] of [['compact','Compact','Compact'],['section','Section by Section','Secțiune cu secțiune'],['full','Full Reading','Lectură completă']]){const b=document.createElement('button');b.type='button';b.textContent=tr(en,rom);b.onclick=()=>{mode=id;update();};controls.append(b);buttons.set(id,b);}controls.append(actions);
 for(const s of lessonSections){const a=card({family:2,title:s[lang],href:'#'+s.id,ro});a.dataset.section=s.id;grid.append(a);}
 attachGrid(grid);
 function mount(target,s){const h=document.createElement('h3');h.id=s.id;h.tabIndex=-1;h.textContent=s[lang];target.setAttribute('aria-labelledby',h.id);const p=document.createElement('p');p.textContent=tr('Content integration is pending for this section.','Integrarea conținutului acestei secțiuni este în așteptare.');target.append(h,p);renderContent(target,s.id,moduleId,lessonId,lang);renderActivities(target,s.id,lessonId,lang,practiceSession);renderRevision(target,s.id,lessonId,lang);renderTools(target,s.id,lessonId,lang,practiceSession);renderAdaptive(target,s.id,lessonId,lang,practiceSession);return h;}
 function update(){parent.dataset.readingMode=mode;let selected=resolveSection(location.hash);for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(id===mode));grid.hidden=mode!=='compact';panel.replaceChildren();panel.removeAttribute('aria-labelledby');panel.hidden=false;
 for(const a of grid.children){if(a.dataset.section===selected?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
 if(mode==='full'){for(const s of lessonSections){const part=document.createElement('section');part.className='reading-part';panel.append(part);mount(part,s);}return;}
 if(mode==='section')selected??=lessonSections[0];if(!selected){panel.hidden=true;return;}
 const h=mount(panel,selected);
 if(mode==='section'){const nav=document.createElement('nav');nav.className='lesson-section-navigation';nav.setAttribute('aria-label',tr('Section navigation','Navigare secțiuni'));const i=lessonSections.indexOf(selected);for(const [j,label] of [[i-1,tr('Previous section','Secțiunea anterioară')],[i+1,tr('Next section','Secțiunea următoare')]]){if(lessonSections[j]){const link=document.createElement('a');link.href='#'+lessonSections[j].id;link.textContent=label;nav.append(link);}}panel.append(nav);}
 h.focus({preventScroll:true});h.scrollIntoView({block:'nearest'});
 }
 window.addEventListener('hashchange',update);window.addEventListener('cnc-anchor-normalized',update);update();
}

// Isolated review projection; never fetch legacy lesson data.
export function renderReviewSections(doc,article,p){for(const {id} of lessonSections){const section=doc.createElement('section');section.dataset.section=id;const heading=doc.createElement('h2');heading.textContent=lessonSections.find(s=>s.id===id)[p.lang];section.append(heading);for(const x of p.sections[id]){for(const k of ['title','body','question','answer'])if(x[k]!==undefined){const n=doc.createElement('p');n.textContent=x[k];section.append(n);}if(id==='assessment'){const n=doc.createElement('p');n.textContent=String(x.required)+' / '+x.evidenceType;section.append(n);}}article.append(section);}}
