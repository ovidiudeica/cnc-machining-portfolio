export const routes=Object.freeze([
{id:'home',path:'index.html',en:'Home',ro:'Acasă'},
{id:'about',path:'about.html',en:'About Me',ro:'Despre mine'},
{id:'training',path:'training.html',en:'CNC Training',ro:'Formare CNC'},
{id:'library',path:'library.html',en:'Technical Library',ro:'Bibliotecă tehnică'}]);
const legacy={ 'dashboard.html':'about','roadmap.html':'about','journal.html':'about','skills.html':'about','certificates.html':'about','projects.html':'about','exercises.html':'training','fundamentals.html':'library','programming.html':'library','glossary.html':'library'};
export function resolve(path){const name=path.split('/').pop()||'index.html';return routes.find(r=>r.path===name)?.id??legacy[name]??null;}
export function prototypeHref(id,lang='en'){if(!routes.some(r=>r.id===id)||!['en','ro'].includes(lang))throw Error('Invalid route');return '?view='+id+'&lang='+lang;}
