import {mountRelated,libraryNode} from '../v7-search/related-view.mjs';

import {renderDocumentation} from './documentation.mjs';
import {renderModules} from './modules.mjs';
import {renderTables} from './tables.mjs';
import {renderControls} from './controls.mjs';
import {renderMachines} from './machines.mjs';
import {renderDrawings} from './drawings.mjs';
import {renderMaterials} from './materials.mjs';
import {renderCuttingTools} from './cutting-tools.mjs';
import {renderMetrology} from './metrology.mjs';
import {renderFormulas} from './formulas.mjs';
import {renderPrograms} from './programs.mjs';
import {renderGlossary} from './glossary.mjs';
import {libraryCards,libraryDestination,libraryHref} from './registry.mjs';
import {card} from '../v7-design/cards.mjs';import {attachGrid} from '../v7-design/grid.mjs';
export function renderLibrary(main,params,lang){const ro=lang==='ro',tr=(a,b)=>ro?b:a,record=params.get('record'),selected=libraryDestination(record),section=document.createElement('section');section.setAttribute('aria-labelledby','library-title');const h=document.createElement('h2');h.id='library-title';h.textContent=selected?selected[lang]:tr('Technical reference collections','Colecții de referință tehnică');section.append(h);main.append(section);
if(selected){const p=document.createElement('p');p.textContent=tr('Reference content integration is pending.','Integrarea materialelor de referință este în așteptare.');if(!['glossary','gm-code','formulas','metrology','tools','materials','drawings','machines','controls','tables','modules','documentation'].includes(selected.id))section.append(p);const a=document.createElement('a');a.href='?view=library&lang='+lang;a.textContent=tr('Back to Technical Library','Înapoi la biblioteca tehnică');section.append(a);if(selected.id==='glossary')renderGlossary(section,lang);if(selected.id==='gm-code')renderPrograms(section,lang);if(selected.id==='formulas')renderFormulas(section,lang);if(selected.id==='metrology')renderMetrology(section,lang);if(selected.id==='tools')renderCuttingTools(section,lang);if(selected.id==='materials')renderMaterials(section,lang);if(selected.id==='drawings')renderDrawings(section,lang);if(selected.id==='machines')renderMachines(section,lang);if(selected.id==='controls')renderControls(section,lang);if(selected.id==='tables')renderTables(section,lang);if(selected.id==='modules')renderModules(section,lang);if(selected.id==='documentation')renderDocumentation(section,lang);if(['glossary','gm-code','formulas','tables','documentation'].includes(selected.id))mountRelated(section,()=>libraryNode(selected.id,location.hash),lang);return;}
if(record){const p=document.createElement('p');p.setAttribute('role','status');p.textContent=tr('Unknown reference collection.','Colecție de referință necunoscută.');section.append(p);}
const grid=document.createElement('div');grid.id='library-grid';grid.className='grid';for(const item of libraryCards){const a=card({family:6,title:item[lang],href:libraryHref(item.id,lang),ro});a.dataset.libraryId=item.id;grid.append(a);}section.append(grid);attachGrid(grid);}
