import {renderEvidence} from './evidence-view.mjs';
import {renderRetention} from './retention-view.mjs';
import {renderActivities} from './activities-view.mjs';
import {renderProgressDemo} from './progress-view.mjs';
import {aboutCards,aboutHref,aboutDestination} from './registry.mjs';
import {card} from '../v7-design/cards.mjs';
import {attachGrid} from '../v7-design/grid.mjs';
export function renderAbout(main,params,lang){
 const ro=lang==='ro',selected=aboutDestination(params.get('record'));
 const section=document.createElement('section');section.setAttribute('aria-labelledby','about-section-title');
 const h=document.createElement('h2');h.id='about-section-title';h.textContent=selected?selected[lang]:(ro?'Centrul meu de formare':'My learning centre');section.append(h);
 if(selected){const p=document.createElement('p');p.textContent=ro?'Acces privat — datele nu sunt conectate.':'Private access — records are not connected.';section.append(p);const back=document.createElement('a');back.href='?view=about&lang='+lang;back.textContent=ro?'Înapoi la Despre mine':'Back to About Me';section.append(back);renderProgressDemo(section,selected.id,lang);renderActivities(section,selected.id,lang);renderRetention(section,selected.id,lang);renderEvidence(section,selected.id,lang);}
 else{const grid=document.createElement('div');grid.className='grid';grid.id='about-grid';for(const item of aboutCards){const a=card({family:2,title:item[lang],href:aboutHref(item.id,lang),ro});a.dataset.aboutId=item.id;grid.append(a);}section.append(grid);main.append(section);attachGrid(grid);return;}
 main.append(section);
}
