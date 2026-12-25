import {boundSyntheticProjection,syntheticGraphConfig} from '../v7-training/synthetic-review-view.mjs';

const normalizeAlias=value=>{
 if(typeof value!=='string'||value.length>100||/[\p{Cc}\p{Cf}\p{Cs}]/u.test(value))throw Error('Invalid alias');
 const normalized=value.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
 if(!normalized||normalized.length>100)throw Error('Invalid alias');
 return normalized;
};
const mounts=new WeakMap();
let mountSequence=0;
const freezeTree=value=>{
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){
  for(const child of Object.values(value))freezeTree(child);
  Object.freeze(value);
 }
 return value;
};

export async function createSyntheticGraph(snapshot,expected,raw,classification='D01',restoredSourceRevision=null){
 if(!['D01','D02'].includes(classification))throw Error('Restricted graph classification');
 const en=await boundSyntheticProjection(snapshot,expected,raw,classification,'en','practice',restoredSourceRevision);
 const ro=await boundSyntheticProjection(snapshot,expected,raw,classification,'ro','practice',restoredSourceRevision);
 if(en.revision!==ro.revision||en.digest!==ro.digest||en.packageDigest!==ro.packageDigest||JSON.stringify(en.binding)!==JSON.stringify(ro.binding))throw Error('Mixed synthetic graph revision');
 const exercise=en.sections.exercises[0];
 const exerciseRo=ro.sections.exercises[0];
 if(!exercise||!exerciseRo||exercise.id!==exerciseRo.id)throw Error('Invalid synthetic exercise');
 const input=syntheticGraphConfig(raw);
 const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
 const bilingual=v=>exact(v,['en','ro'])&&['en','ro'].every(lang=>typeof v[lang]==='string'&&v[lang].trim()&&v[lang].length<=256);
 const validKey=(key,prefix)=>typeof key==='string'&&new RegExp('^'+prefix+'[a-z0-9-]{1,64}$').test(key);
 const validAnchor=value=>typeof value==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(value);
 if(!exact(input,['topics','projects','edges'])||!Array.isArray(input.topics)||!input.topics.length||input.topics.length>100||!Array.isArray(input.projects)||input.projects.length>100||!Array.isArray(input.edges)||input.edges.length>1000)throw Error('Invalid synthetic graph');
 const topics=input.topics.map(topic=>{
  if(!exact(topic,['key','title','aliases','anchor'])||!validKey(topic.key,'topic:')||!bilingual(topic.title)||!validAnchor(topic.anchor)||!exact(topic.aliases,['en','ro']))throw Error('Invalid synthetic topic');
  for(const lang of ['en','ro'])if(!Array.isArray(topic.aliases[lang])||!topic.aliases[lang].length||topic.aliases[lang].length>20||topic.aliases[lang].some(a=>typeof a!=='string'||!a.trim()||a.length>100))throw Error('Invalid synthetic alias');
  return structuredClone(topic);
 });
 const projects=input.projects.map(project=>{
  if(!exact(project,['key','title','anchor'])||!validKey(project.key,'project:')||!bilingual(project.title)||!validAnchor(project.anchor))throw Error('Invalid synthetic project');
  return {...structuredClone(project),type:'project'};
 });
 const records=[
  {key:'exercise:'+exercise.id,type:'exercise',title:{en:exercise.question,ro:exerciseRo.question},anchor:'review-'+exercise.id},
  ...projects,
  ...topics.map(topic=>({...topic,type:'topic'}))
 ];
 const recordByKey=new Map();
 const anchors=new Set();
 for(const record of records){
  if(recordByKey.has(record.key)||anchors.has(record.anchor))throw Error('Duplicate synthetic graph identity');
  recordByKey.set(record.key,record);
  anchors.add(record.anchor);
 }
 const aliases=new Map();
 for(const topic of topics)for(const lang of ['en','ro'])for(const alias of topic.aliases[lang]){
  const normalized=normalizeAlias(alias);
  const key=lang+':'+normalized;
  if(aliases.has(key))throw Error('Alias collision');
  aliases.set(key,topic.key);
 }
 const edges=input.edges.map(edge=>{
  if(!exact(edge,['from','to','relation'])||!recordByKey.has(edge.from)||!recordByKey.has(edge.to)||edge.from===edge.to||!['contains','links-project','supports'].includes(edge.relation))throw Error('Invalid synthetic graph edge');
  if(edge.relation==='links-project'&&recordByKey.get(edge.to).type!=='project')throw Error('Invalid project edge');
  return {...structuredClone(edge),source:en.revision};
 });
 const seen=new Set();
 for(const edge of edges){
  const key=JSON.stringify([edge.from,edge.to,edge.relation]);
  if(seen.has(key))throw Error('Duplicate edge');
  seen.add(key);
 }
 const copy=()=>structuredClone({revision:en.revision,digest:en.digest,records,edges,topics,projects});
 const graph=copy();
 const adj=new Map(records.map(r=>[r.key,[]]));
 for(const edge of edges){adj.get(edge.from).push(edge);adj.get(edge.to).push(edge);}
 function related(key,{relation,lang='en'}={}){
  if(lang!=='en'&&lang!=='ro')throw Error('Invalid graph language');
  if(relation&&!['contains','links-project','supports'].includes(relation))throw Error('Invalid graph relation');
  if(!adj.has(key))return [];
  return adj.get(key).filter(e=>!relation||e.relation===relation).map(e=>{
   const record=records.find(r=>r.key=== (e.from===key?e.to:e.from));
   return {record:{key:record.key,title:record.title[lang],anchor:record.anchor},relation:e.relation,direction:e.from===key?'outgoing':'incoming',source:e.source};
  }).sort((a,b)=>a.record.key.localeCompare(b.record.key));
 }
 function resolveAlias(alias,lang='en'){
  if(lang!=='en'&&lang!=='ro')throw Error('Invalid graph language');
  if(typeof alias!=='string'||!alias.trim())throw Error('Invalid alias');
  const key=lang+':'+normalizeAlias(alias);
  const topicKey=aliases.get(key);
  if(!topicKey)throw Error('Unknown alias');
  return structuredClone(recordByKey.get(topicKey));
 }
 const owner=Object.freeze({});
 function unmount(parent){
  const entry=mounts.get(parent);
  if(!entry||entry.owner!==owner)return false;
  entry.dispose(true);return true;
 }
 function mount(parent,lang){
  if(!['en','ro'].includes(lang)||!parent?.isConnected||!parent.ownerDocument?.defaultView)throw Error('Invalid graph target');
  const doc=parent.ownerDocument,view=doc.defaultView;
  if(parent.getRootNode&&parent.getRootNode()!==doc)throw Error('Unsupported graph root');
  const previous=mounts.get(parent);
  if(previous&&previous.owner!==owner)throw Error('Foreign graph mount');
  const root=doc.createElement('div');
  root.dataset.revision=graph.revision;
  root.dataset.digest=graph.digest;
  let prefix;
  do{prefix='synthetic-graph-'+(++mountSequence)+'-';}while(topics.some(t=>doc.getElementById(prefix+t.anchor)));
  const targets=new Map(),links=[];
  let disposed=false;
  const active=()=>!disposed&&root.isConnected&&root.ownerDocument===doc;
  for(const topic of topics){
   const a=doc.createElement('a');
   const section=doc.createElement('section');
   section.id=prefix+topic.anchor;
   a.href='#'+section.id;
   a.textContent=topic.title[lang];
   section.tabIndex=-1;
   section.textContent=topic.title[lang];
   targets.set('#'+section.id,section);
   root.append(a,section);
   links.push(a);
   a.onclick=e=>{e.preventDefault();if(!active()||doc.getElementById(section.id)!==section)return;if(view.location.hash!==a.hash)view.history.pushState(null,'',a.hash);section.focus();};
  }
  const syncFocus=()=>{if(active()){const target=targets.get(view.location.hash);if(target&&doc.getElementById(target.id)===target)target.focus();}};
  const dispose=(remove=false)=>{if(disposed)return;disposed=true;for(const link of links){link.onclick=null;link.removeAttribute?.('href');}targets.clear();view.removeEventListener('popstate',syncFocus);view.removeEventListener('hashchange',syncFocus);observer.disconnect();if(mounts.get(parent)===entry)mounts.delete(parent);if(remove&&root.parentNode===parent)root.remove();};
  const observer=new view.MutationObserver(()=>{if(!active())dispose();});
  const entry={owner,dispose};
  previous?.dispose();
  try{
  parent.replaceChildren(root);
  mounts.set(parent,entry);
  view.addEventListener('popstate',syncFocus);
  view.addEventListener('hashchange',syncFocus);
  observer.observe(doc.documentElement,{childList:true,subtree:true});
  syncFocus();
  }catch(error){dispose(true);throw error;}
  return structuredClone(graph);
 }
 return Object.freeze(freezeTree({
  digest:graph.digest,
  revision:graph.revision,
  records:copy().records,
  edges:copy().edges,
  topics:copy().topics,
  related,
  resolveAlias,
  mount,unmount
 }));
}
