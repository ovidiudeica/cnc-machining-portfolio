// Synthetic definition-only input contract. No filesystem access or legacy parser.
import {copyReviewJson} from '../../candidate-v7/assets/data/public-learning-records.mjs';
export function extractDefinitions(input){
 const rows=copyReviewJson(input),fail=()=>{throw Error('Invalid definition-only input');};
 if(!Array.isArray(rows)||rows.length!==22)fail();const seen=new Set();
 const definitions=rows.map(r=>{if(!r||Object.keys(r).sort().join(',')!=='id,title'||typeof r.id!=='string'||!/^[A-Za-z0-9_-]{1,120}$/.test(r.id)||seen.has(r.id)||!r.title||Object.keys(r.title).sort().join(',')!=='en,ro'||!['en','ro'].every(k=>typeof r.title[k]==='string'&&r.title[k].trim()&&r.title[k].length<=240))fail();seen.add(r.id);return {id:r.id,title:r.title,mappingStatus:'unresolved'};});
 return {schemaVersion:1,definitions,manualReviewRequired:true,publicationAuthorized:false,officialMastery:false};
}

// Explicit proposed mappings against a validated curriculum resource allowlist.
export function reconcileDefinitions(input,resourceIds,proposals){
 const report=extractDefinitions(input),ids=copyReviewJson(resourceIds),rows=copyReviewJson(proposals),valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x),fail=()=>{throw Error('Invalid definition mapping');};
 if(!Array.isArray(ids)||!ids.every(valid)||new Set(ids).size!==ids.length||!Array.isArray(rows))fail();
 const allowed=new Set(ids),known=new Set(report.definitions.map(x=>x.id)),mapped=new Map();
 for(const r of rows){if(!r||Object.keys(r).sort().join(',')!=='id,resourceIds'||!known.has(r.id)||mapped.has(r.id)||!Array.isArray(r.resourceIds)||!r.resourceIds.length||new Set(r.resourceIds).size!==r.resourceIds.length||!r.resourceIds.every(x=>allowed.has(x)))fail();mapped.set(r.id,r.resourceIds);}
 return {...report,definitions:report.definitions.map(x=>({...x,mappingStatus:mapped.has(x.id)?'proposed-unverified':'unresolved',resourceIds:mapped.get(x.id)??[]}))};
}
