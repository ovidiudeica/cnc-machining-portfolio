import {renderAdaptive} from './adaptive-view.mjs';
import {renderTools} from './tools-view.mjs';
import {renderRevision} from './revision.mjs';
import {renderActivities} from './assessment.mjs';
import {renderContent} from './content-view.mjs';
import {card} from '../v7-design/cards.mjs';
import {attachGrid} from '../v7-design/grid.mjs';
export const lessonSections=Object.freeze([
 ['theory','Theory','Teorie'],['visual-lab','Visual Lab','Laborator vizual'],['exercises','Exercises','Exerciții'],['assessment','Assessment','Evaluare'],['revision','Revision','Recapitulare'],['references','References','Referințe']
].map(([id,en,ro])=>Object.freeze({id,en,ro})));
export function resolveSection(hash){return lessonSections.find(s=>'#'+s.id===hash)??null;}
export function renderLessonSections(parent,lang,moduleId,lessonId){
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,grid=document.createElement('div');grid.id='lesson-sections';grid.className='grid';parent.append(grid);
 const panel=document.createElement('section');panel.id='lesson-section-panel';panel.hidden=true;parent.append(panel);
 for(const s of lessonSections){const a=card({family:2,title:s[lang],href:'#'+s.id,ro});a.dataset.section=s.id;grid.append(a);}
 attachGrid(grid);
 function update(){const selected=resolveSection(location.hash);panel.replaceChildren();panel.hidden=!selected;
 for(const a of grid.children){if(a.dataset.section===selected?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
 if(!selected)return;
 const h=document.createElement('h3');h.id=selected.id;h.tabIndex=-1;h.textContent=selected[lang];panel.setAttribute('aria-labelledby',h.id);
 const p=document.createElement('p');p.textContent=tr('Content integration is pending for this section.','Integrarea conținutului acestei secțiuni este în așteptare.');panel.append(h,p);renderContent(panel,selected.id,moduleId,lessonId,lang);renderActivities(panel,selected.id,lessonId,lang);renderRevision(panel,selected.id,lessonId,lang);renderTools(panel,selected.id,lessonId,lang);renderAdaptive(panel,selected.id,lessonId,lang);h.focus({preventScroll:true});h.scrollIntoView({block:'nearest'});
 }
 window.addEventListener('hashchange',update);update();
}
