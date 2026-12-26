import {mountRelated} from '../v7-search/related-view.mjs';

import {mountPrint} from './print-view.mjs';
import {renderLessonSections} from './lesson-sections.mjs';
import {lessonNavigation} from './navigation.mjs';
import catalog from './catalog.mjs';import {indexCurriculum,trainingContext,trainingHref} from './curriculum.mjs';import {card} from '../v7-design/cards.mjs';import {attachGrid} from '../v7-design/grid.mjs';
const index=indexCurriculum(catalog);
export function renderTraining(main,params,lang){const ro=lang==='ro',tr=(a,b)=>ro?b:a,ctx=trainingContext(index,params);const section=document.createElement('section');section.id='training-catalog';main.append(section);
 if(ctx.invalid){const p=document.createElement('p');p.setAttribute('role','status');p.textContent=tr('Invalid curriculum path.','Traseu curricular invalid.');section.append(p);}
 const {stage,module,lesson}=ctx.invalid?{}:ctx;const h=document.createElement('h2');h.textContent=(lesson||module||stage)?.title[lang]??tr('Training stages','Etape de formare');section.append(h);
 if(lesson){const p=document.createElement('p');p.textContent=tr('Educational material; personal results are separate.','Material educațional; rezultatele personale sunt separate.');section.append(p);const n=lessonNavigation(params,lang);const position=document.createElement('p');position.textContent=tr('Lesson ','Lecția ')+n.position+' / '+n.total;section.append(position);mountPrint(section,lang,module.id,lesson.id,lesson.title[lang]);renderLessonSections(section,lang,module.id,lesson.id);const nav=document.createElement('nav');nav.className='breadcrumbs';nav.setAttribute('aria-label',tr('Lesson navigation','Navigare între lecții'));for(const [label,href] of [[tr('Previous lesson','Lecția anterioară'),n.previous?.href],[tr('All module lessons','Toate lecțiile modulului'),n.parent],[tr('Next lesson','Lecția următoare'),n.next?.href]]){if(!href)continue;const a=document.createElement('a');a.textContent=label;a.href=href;nav.append(a);}section.append(nav);mountRelated(section,()=> 'lesson:'+lesson.id,lang);return;}
 section.classList.add('training-redesign');section.dataset.catalogLevel=module?'module':stage?'stage':'overview';
 const grid=document.createElement('div');grid.className='grid training-grid';section.append(grid);
 const items=module?module.lessons:stage?stage.moduleIds.map(id=>index.modules.get(id)):catalog.stages;
 for(const item of items){const meta=module?tr('Lesson ','Lecția ')+(items.indexOf(item)+1):stage?item.lessons.length+' '+tr('lessons','lecții'):item.moduleIds.length+' '+tr('modules','module')+' · '+item.moduleIds.reduce((n,id)=>n+index.modules.get(id).lessons.length,0)+' '+tr('lessons','lecții');const href=module?trainingHref(lang,stage.id,module.id,item.id):stage?trainingHref(lang,stage.id,item.id):trainingHref(lang,item.id);grid.append(card({family:module?5:stage?4:3,title:item.title[lang],meta,href,ro}));}attachGrid(grid,{min:220,gap:16,max:module?2:4});
}
