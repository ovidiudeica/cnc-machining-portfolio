export const routes=Object.freeze([
{id:'home',path:'index.html',en:'Home',ro:'Acasă'},
{id:'about',path:'about.html',en:'About Me',ro:'Despre mine'},
{id:'training',path:'training.html',en:'CNC Training',ro:'Formare CNC'},
{id:'library',path:'library.html',en:'Technical Library',ro:'Bibliotecă tehnică'}]);
const legacy={ 'dashboard.html':'about','roadmap.html':'about','journal.html':'about','skills.html':'about','certificates.html':'about','projects.html':'about','exercises.html':'training','fundamentals.html':'library','programming.html':'library','glossary.html':'library'};
export function resolve(path){const name=path.split('/').pop()||'index.html';return routes.find(r=>r.path===name)?.id??legacy[name]??null;}
export function prototypeHref(id,lang='en'){if(!routes.some(r=>r.id===id)||!['en','ro'].includes(lang))throw Error('Invalid route');return '?view='+id+'&lang='+lang;}

const allowed=['stage','module','lesson','record'];
export function deepLink(raw,lang='en'){
 const u=new URL(raw,'https://prototype.invalid/');if(u.origin!=='https://prototype.invalid')throw Error('External route');
 const id=resolve(u.pathname);if(!id)throw Error('Unknown route');
 const q=new URLSearchParams(prototypeHref(id,lang).slice(1));q.set('source',u.pathname.split('/').pop()||'index.html');
 for(const k of allowed){const v=u.searchParams.get(k);if(v!==null){if(!/^[A-Za-z0-9_-]{1,120}$/.test(v))throw Error('Invalid identifier');q.set(k,v);}}
 if(u.hash&&!/^#[A-Za-z0-9_-]{1,120}$/.test(u.hash))throw Error('Invalid anchor');
 return '?'+q.toString()+u.hash;
}
export function switchLanguage(search,hash,lang){
 const q=new URLSearchParams(search);const id=q.get('view')||'home';prototypeHref(id,lang);q.set('lang',lang);return '?'+q.toString()+hash;
}
export function breadcrumbs(search,lang='en'){
 const q=new URLSearchParams(search),id=q.get('view')||'home',r=routes.find(x=>x.id===id)||routes[0];const result=[{label:routes[0][lang],href:prototypeHref('home',lang)}];if(r.id==='home')return result;
 result.push({label:r[lang],href:prototypeHref(r.id,lang)});
 const p=new URLSearchParams(prototypeHref(r.id,lang).slice(1));if(q.has('source'))p.set('source',q.get('source'));
 for(const k of allowed){const v=q.get(k);if(v&&/^[A-Za-z0-9_-]{1,120}$/.test(v)){p.set(k,v);result.push({label:v,href:'?'+p.toString()});}}
 return result;
}
