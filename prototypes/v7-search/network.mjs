import catalog from '../v7-training/catalog.mjs';
import {formulas} from '../v7-library/formulas.mjs';
import {tables} from '../v7-library/tables.mjs';
import {documentationIndex} from '../v7-library/documentation.mjs';
export function buildNetwork(index,{revision,programs}){const nodes=new Map(index.map(r=>[r.key,r]));if(nodes.size!==index.length)throw Error('Duplicate node');const edges=[],seen=new Set(),adj=new Map(index.map(r=>[r.key,[]]));
function add(from,to,relation,source){if(!nodes.has(from)||!nodes.has(to)||from===to)throw Error('Invalid edge '+from+' '+to);const key=JSON.stringify([from,to,relation]);if(seen.has(key))return;seen.add(key);const edge=Object.freeze({from,to,relation,source});edges.push(edge);adj.get(from).push(edge);adj.get(to).push(edge);}
for(const s of catalog.stages)for(const mid of s.moduleIds){add('stage:'+s.id,'module:'+mid,'contains','catalog');const m=catalog.modules.find(x=>x.id===mid);for(const l of m.lessons)add('module:'+mid,'lesson:'+l.id,'contains','catalog');}
for(const n of index)if(n.type==='topic')add('lesson:'+n.destination.params.lesson,n.key,'contains','studySections');
for(const f of formulas)add('lesson:'+f.lesson,'formula:'+f.id,'explains','formulas');
for(const t of tables)for(const row of t.rows)add('lesson:'+row.lesson,'table:'+t.id,'references-table','tables');
for(const d of documentationIndex(revision,programs))for(const s of d.sources)add(s.type+':'+s.id,'document:'+d.id,'cites','documentation');
const collections={term:'glossary',code:'gm-code',formula:'formulas',table:'tables',document:'documentation'};
for(const n of index)if(Object.hasOwn(collections,n.type))add('collection:'+collections[n.type],n.key,'contains','library registry');
return {edges:Object.freeze(edges),related(key,{relation}={}){return (adj.get(key)??[]).filter(e=>!relation||e.relation===relation).map(e=>({record:nodes.get(e.from===key?e.to:e.from),relation:e.relation,direction:e.from===key?'outgoing':'incoming',source:e.source})).sort((a,b)=>a.record.key<b.record.key?-1:a.record.key>b.record.key?1:0);}};}
