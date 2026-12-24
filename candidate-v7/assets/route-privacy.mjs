import catalog from './v7-training/catalog.mjs';
import {aboutCards} from './about-registry.mjs';
import {publicRouteIds} from './legacy-routes.mjs';
import {libraryCards} from './v7-library/registry.mjs';
import {loadKnowledge} from './v7-search/index.mjs';
const one=(q,k)=>q.getAll(k).length===1?q.get(k):null;
const sections=['theory','visual-lab','exercises','assessment','revision','references'];
export async function sanitizeRoute(search,hash='',knowledge=loadKnowledge){
 const raw=new URLSearchParams(search),v=one(raw,'view'),view=['home','about','training','library'].includes(v)?v:'home',q=new URLSearchParams({view,lang:one(raw,'lang')==='ro'?'ro':'en'});
 const record=one(raw,'record'),h=hash.startsWith('#')?hash.slice(1):'';let anchor='';
 if(view==='about'&&aboutCards.some(c=>c.id===record)){
 q.set('record',record);
 if(['exercises','portfolio'].includes(record)){const target=raw.has('legacyRecord')?one(raw,'legacyRecord'):h;if(target&&publicRouteIds[record].includes(target)){try{const response=await fetch(new URL('./v7-training/plans.json',import.meta.url));if(!response.ok)throw Error('Plans unavailable');const plans=await response.json();if(plans[record==='exercises'?'exercises':'projects'].some(x=>x.id===target))q.set('legacyRecord',target);}catch{}}}
 }
 if(view==='training'){
 const lesson=one(raw,'lesson'),module=one(raw,'module'),stage=one(raw,'stage');
 const m=catalog.modules.find(x=>lesson?x.lessons.some(l=>l.id===lesson):x.id===module),s=m?catalog.stages.find(x=>x.moduleIds.includes(m.id)):catalog.stages.find(x=>x.id===stage);
 if(s)q.set('stage',s.id);if(m){q.set('module',m.id);if(m.lessons.some(l=>l.id===lesson)){q.set('lesson',lesson);if(sections.includes(h))anchor=h;}}
 if(['compact','section','full'].includes(one(raw,'mode')))q.set('mode',one(raw,'mode'));
 }
 if(view==='library'&&libraryCards.some(c=>c.id===record))q.set('record',record);
 if(h&&!anchor&&['training','library'].includes(view)){try{const {index}=await knowledge();const match=index.find(x=>x.destination.view===view&&(x.destination.anchor===h||x.anchorAliases?.includes(h))&&Object.entries(x.destination.params).every(([k,val])=>q.get(k)===val));if(match)anchor=match.destination.anchor;}catch{}}
 return {q,hash:anchor?'#'+anchor:''};
}
