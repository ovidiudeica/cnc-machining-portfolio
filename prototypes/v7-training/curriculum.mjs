const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x);
function title(t){return t&&Object.keys(t).sort().join(',')==='en,ro'&&['en','ro'].every(k=>typeof t[k]==='string'&&t[k].trim());}
function exact(o,keys){return o&&Object.keys(o).sort().join(',')===keys.split(',').sort().join(',');}
export function indexCurriculum(c){
 if(!exact(c,'version,sourceRevision,stages,modules')||c.version!==1||!Array.isArray(c.stages)||!Array.isArray(c.modules))throw Error('Invalid catalog');
 const stages=new Map(),modules=new Map(),lessons=new Map(),assigned=new Set();
 for(const m of c.modules){if(!exact(m,'id,title,lessons')||!validId(m.id)||!title(m.title)||modules.has(m.id)||!Array.isArray(m.lessons)||!m.lessons.length)throw Error('Invalid module');modules.set(m.id,m);for(const l of m.lessons){if(!exact(l,'id,title')||!validId(l.id)||!title(l.title)||lessons.has(l.id))throw Error('Invalid lesson');lessons.set(l.id,{lesson:l,module:m});}}
 for(const s of c.stages){if(!exact(s,'id,title,moduleIds')||!validId(s.id)||!title(s.title)||stages.has(s.id)||!Array.isArray(s.moduleIds)||!s.moduleIds.length)throw Error('Invalid stage');stages.set(s.id,s);for(const id of s.moduleIds){if(!modules.has(id)||assigned.has(id))throw Error('Invalid assignment');assigned.add(id);}}
 if(assigned.size!==modules.size)throw Error('Unassigned module');return {stages,modules,lessons};
}
export function trainingContext(index,params){const sid=params.get('stage'),mid=params.get('module'),lid=params.get('lesson');const stage=index.stages.get(sid),module=index.modules.get(mid),lesson=index.lessons.get(lid)?.lesson;if((sid&&!stage)||(mid&&(!stage||!stage.moduleIds.includes(mid)))||(lid&&(!module||!module.lessons.some(l=>l.id===lid))))return {invalid:true};return {stage,module,lesson,invalid:false};}
export function trainingHref(lang,stage,module,lesson){const p=new URLSearchParams({view:'training',lang});if(stage)p.set('stage',stage);if(module)p.set('module',module);if(lesson)p.set('lesson',lesson);return '?'+p;}
