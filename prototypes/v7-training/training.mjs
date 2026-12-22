import catalog from './catalog.mjs';import {indexCurriculum,trainingContext,trainingHref} from './curriculum.mjs';import {card} from '../v7-design/cards.mjs';import {attachGrid} from '../v7-design/grid.mjs';
const index=indexCurriculum(catalog);
export function renderTraining(main,params,lang){const ro=lang==='ro',tr=(a,b)=>ro?b:a,ctx=trainingContext(index,params);const section=document.createElement('section');section.id='training-catalog';main.append(section);
 if(ctx.invalid){const p=document.createElement('p');p.setAttribute('role','status');p.textContent=tr('Invalid curriculum path.','Traseu curricular invalid.');section.append(p);}
 const {stage,module,lesson}=ctx.invalid?{}:ctx;const h=document.createElement('h2');h.textContent=(lesson||module||stage)?.title[lang]??tr('Training stages','Etape de formare');section.append(h);
 if(lesson){const p=document.createElement('p');p.textContent=tr('Lesson content integration is pending.','Integrarea conținutului lecției este în așteptare.');section.append(p);return;}
 const grid=document.createElement('div');grid.className='grid';section.append(grid);
 const items=module?module.lessons:stage?stage.moduleIds.map(id=>index.modules.get(id)):catalog.stages;
 for(const item of items){const meta=module?undefined:stage?item.lessons.length+' '+tr('lessons','lecții'):item.moduleIds.length+' '+tr('modules','module')+' · '+item.moduleIds.reduce((n,id)=>n+index.modules.get(id).lessons.length,0)+' '+tr('lessons','lecții');const href=module?trainingHref(lang,stage.id,module.id,item.id):stage?trainingHref(lang,stage.id,item.id):trainingHref(lang,item.id);grid.append(card({family:module?5:stage?4:3,title:item.title[lang],meta,href,ro}));}attachGrid(grid);
}
