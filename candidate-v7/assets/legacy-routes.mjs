import catalog from './v7-training/catalog.mjs';
export const legacyRoutes=Object.freeze({ 'dashboard.html':['about','dashboard'],'roadmap.html':['about','roadmap'],'journal.html':['about','journal'],'skills.html':['about','skills'],'certificates.html':['about','certificates'],'projects.html':['about','portfolio'],'exercises.html':['about','exercises'],'fundamentals.html':['library','modules'],'programming.html':['library','gm-code'],'glossary.html':['library','glossary'],'training.html':['training'],'about.html':['about'],'library.html':['library']});
const safe=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x);
export function legacyDestination(name,search='',hash=''){
 if(!Object.hasOwn(legacyRoutes,name))throw Error('Unknown legacy route');
 const [view,record]=legacyRoutes[name],raw=new URLSearchParams(search),q=new URLSearchParams({view,lang:raw.get('lang')==='ro'?'ro':'en'});
 if(record)q.set('record',record);
 let anchor=/^#[A-Za-z0-9_-]{1,120}$/.test(hash)?hash:'';
 const old=raw.get('record');
 if(view==='training'){for(const k of ['stage','module','lesson'])if(raw.getAll(k).length===1&&safe(raw.get(k)))q.set(k,raw.get(k));const lesson=q.get('lesson'),module=q.get('module');const m=catalog.modules.find(x=>lesson?x.lessons.some(l=>l.id===lesson):x.id===module);if(m){if(!q.has('module'))q.set('module',m.id);if(!q.has('stage'))q.set('stage',catalog.stages.find(s=>s.moduleIds.includes(m.id)).id);}if(['compact','section','full'].includes(raw.get('mode')))q.set('mode',raw.get('mode'));}
 if(view==='library'&&['glossary','gm-code'].includes(record)&&raw.getAll('record').length===1&&safe(old))anchor='#'+old;
 if(view==='about'&&safe(old)&&raw.getAll('record').length===1)q.set('legacyRecord',old);
 if(record==='modules'&&safe(old)&&raw.getAll('record').length===1){const m=catalog.modules.find(x=>x.id===old),s=catalog.stages.find(x=>x.moduleIds.includes(old));if(m&&s){q.set('view','training');q.delete('record');q.set('stage',s.id);q.set('module',m.id);}}
 return './index.html?'+q+anchor;
}
