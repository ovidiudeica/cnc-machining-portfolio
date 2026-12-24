import {stableTopic} from '../v7-training/anchors.mjs';
import catalog from '../v7-training/catalog.mjs';
import {libraryCards} from '../v7-library/registry.mjs';
import {formulas} from '../v7-library/formulas.mjs';
import {tables} from '../v7-library/tables.mjs';
import {documentationIndex} from '../v7-library/documentation.mjs';
const pair=x=>{if(typeof x?.en!=='string'||typeof x?.ro!=='string')throw Error('Invalid bilingual field');return {en:x.en,ro:x.ro};};
const target=(view,params={},anchor='')=>({view,params,anchor});
export function buildIndex({contents,glossary,programs,revision}){const records=[],ids=new Set();function add(type,id,title,body,destination,aliases=[]){const key=type+':'+id;if(ids.has(key))throw Error('Duplicate index ID');ids.add(key);records.push({key,type,title:pair(title),body:pair(body),destination,...(aliases.length?{anchorAliases:aliases}: {})});}const empty={en:'',ro:''};
for(const s of catalog.stages){add('stage',s.id,s.title,empty,target('training',{stage:s.id}));for(const mid of s.moduleIds){const m=catalog.modules.find(m=>m.id===mid);add('module',mid,m.title,empty,target('training',{stage:s.id,module:mid}));for(const l of m.lessons){const c=contents[mid]?.[l.id];if(!c)throw Error('Missing lesson '+l.id);const p={stage:s.id,module:mid,lesson:l.id};add('lesson',l.id,l.title,c.body,target('training',p,'theory'));for(const section of c.studySections??[]){const identity=stableTopic(section,l.id);add('topic',identity.id,section.title,section.body,target('training',p,identity.id),[identity.alias]);}}}}
for(const c of libraryCards)add('collection',c.id,c,empty,target('library',{record:c.id}));
for(const g of glossary)add('term',g.id,g.title,g.definition,target('library',{record:'glossary'},g.id));
for(const p of programs)add('code',p.id,p.title,p.body,target('library',{record:'gm-code'},p.id));
for(const f of formulas)add('formula',f.id,f,{en:f.expression,ro:f.expression},target('library',{record:'formulas'},f.id));
for(const t of tables)add('table',t.id,t,{en:t.rows.map(r=>r.en+' '+r.value).join(' · '),ro:t.rows.map(r=>r.ro+' '+r.value).join(' · ')},target('library',{record:'tables'},'table-'+t.id));
for(const d of documentationIndex(revision,programs))add('document',d.id,d.title,{en:d.aliases.map(t=>t.en).join(' · '),ro:d.aliases.map(t=>t.ro).join(' · ')},target('library',{record:'documentation'},d.id),[d.legacyId]);
return records;}
export function resultHref(record,lang){if(!['en','ro'].includes(lang))throw Error('Invalid language');const d=record.destination;if(!['training','library'].includes(d.view))throw Error('Invalid destination');return '?'+new URLSearchParams({view:d.view,lang,...d.params})+(d.anchor?'#'+encodeURIComponent(d.anchor):'');}
async function readKnowledge(){const read=async p=>{const r=await fetch(new URL(p,import.meta.url));if(!r.ok)throw Error('Index source unavailable');return r.json();};const [entries,glossary,programs,revision]=await Promise.all([Promise.all(catalog.modules.map(async m=>[m.id,await read('../v7-training/content/'+m.id+'.json')])),read('../v7-library/glossary.json'),read('../v7-library/programs.json'),read('../v7-training/revision.json')]);const index=buildIndex({contents:Object.fromEntries(entries),glossary,programs,revision});validateIndex(index);return freezeTree({index,revision,programs});}
function freezeTree(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){for(const child of Object.values(value))freezeTree(child);Object.freeze(value);}return value;}
export function validateIndex(index){const keys=new Set(),destinations=new Set();for(const r of index){if(!/^[a-z]+:[A-Za-z0-9_:-]+$/.test(r.key)||keys.has(r.key))throw Error('Invalid index key');keys.add(r.key);const d=r.destination;if(!['training','library'].includes(d.view)||!Object.keys(d.params).every(k=>['stage','module','lesson','record'].includes(k))||!Object.values(d.params).every(v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(v))||(d.anchor&&!/^[A-Za-z0-9_-]{1,120}$/.test(d.anchor)))throw Error('Invalid destination');const href=resultHref(r,'en');const aliases=r.anchorAliases??[];if(!Array.isArray(aliases)||aliases.some(a=>typeof a!=='string'||!(r.type==='topic'?/^theory-topic-(0|[1-9][0-9]{0,2})$/.test(a):r.type==='document'&&/^DOC-[0-9]{3}$/.test(a))))throw Error('Invalid anchor alias');for(const uri of [href,...aliases.map(a=>href.slice(0,href.indexOf('#')+1)+a)]){if(destinations.has(uri))throw Error('Duplicate destination or alias');destinations.add(uri);}if(!r.title.en.trim()||!r.title.ro.trim())throw Error('Empty title');}return true;}
export function createKnowledgeLoader(read=readKnowledge){let pending;return ()=>{if(!pending)pending=Promise.resolve().then(read).catch(e=>{pending=null;throw e;});return pending;};}
export const loadKnowledge=createKnowledgeLoader();
export async function loadIndex(){return (await loadKnowledge()).index;}

