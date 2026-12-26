// Isolated metadata companion; no persistence, approval or result derivation.
import {copyReviewJson,validateLearningReview} from './public-learning-records.mjs';
import {POLICY_VERSION} from './classification.mjs';
export const METADATA_SCHEMA_VERSION=1;
const fail=()=>{throw Error('Invalid metadata companion');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys.split(',').sort().join(',');
const kinds=['lesson','assessment','exercise','revision'];
const origins=['chatgpt-reviewed','self-reported','legacy-unverified','unknown'];
// Serialized input is deliberately separate from parsed object validation.
// Scan JSON grammar before JSON.parse can collapse duplicate object keys.
export function parseMetadataJson(raw){
 if(typeof raw!=='string'||raw.length>5*1024*1024||new TextEncoder().encode(raw).length>5*1024*1024)fail();
 let i=0,nodes=0;
 const ws=()=>{while(i<raw.length&&/[\x20\t\r\n]/.test(raw[i]))i++;};
 function str(){ws();if(raw[i]!=='"')fail();const start=i++;while(i<raw.length){const c=raw[i++];if(c==='\\'){i++;continue;}if(c==='"')return JSON.parse(raw.slice(start,i));}fail();}
 function value(depth){
  if(++nodes>150000||depth>32)fail();ws();const c=raw[i];
  if(c==='{'){i++;ws();const seen=new Set();if(raw[i]==='}'){i++;return;}while(true){const k=str();if(seen.has(k))fail();seen.add(k);ws();if(raw[i++]!==':')fail();value(depth+1);ws();const sep=raw[i++];if(sep==='}')return;if(sep!==',')fail();}}
  if(c==='['){i++;ws();if(raw[i]===']'){i++;return;}while(true){value(depth+1);ws();const sep=raw[i++];if(sep===']')return;if(sep!==',')fail();}}
  if(c==='"'){str();return;}
  const m=/^(?:true|false|null|-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?)/.exec(raw.slice(i));if(!m)fail();i+=m[0].length;
 }
 value(0);ws();if(i!==raw.length)fail();return copyReviewJson(JSON.parse(raw));
}
// Context is a caller-selected, validated v1 review and explicit definition registry.
// Revision equality binds labels, not authenticated content or checkout identity.
export function validateMetadataCompanion(input,context){
 const x=copyReviewJson(input),c=copyReviewJson(context);
 if(!exact(c,'review,definitions,definitionRevision')||!id(c.definitionRevision)||!Array.isArray(c.definitions))fail();
 const r=validateLearningReview(c.review),defs=new Map();
 for(const d of c.definitions){if(!exact(d,'id,kind')||!id(d.id)||!kinds.includes(d.kind)||defs.has(d.id))fail();defs.set(d.id,d.kind);}
 if(!exact(x,'schemaVersion,kind,policyVersion,revision,source,activities,manualReviewRequired,publicationAuthorized')||x.schemaVersion!==1||x.kind!=='learning-metadata-companion'||x.policyVersion!==POLICY_VERSION||!id(x.revision)||x.manualReviewRequired!==true||x.publicationAuthorized!==false||!Array.isArray(x.activities))fail();
 if(!exact(x.source,'reviewRevision,curriculumRevision,definitionRevision')||x.source.reviewRevision!==r.revision||x.source.curriculumRevision!==r.records.curriculumRevision||x.source.definitionRevision!==c.definitionRevision)fail();
 const resources=new Set(r.records.criteria.map(v=>v.resourceId)),ids=new Set(),mapped=new Set();
 for(const a of x.activities){
  if(!exact(a,'id,resourceId,kind,definitionId,mappingStatus,origin,verification')||!id(a.id)||ids.has(a.id)||!resources.has(a.resourceId)||mapped.has(a.resourceId)||!origins.includes(a.origin)||a.verification!=='unverified')fail();
  ids.add(a.id);mapped.add(a.resourceId);
  if(a.mappingStatus==='unresolved'){if(a.kind!==null||a.definitionId!==null)fail();}
  else if(a.mappingStatus==='declared'){if(!kinds.includes(a.kind)||!id(a.definitionId)||defs.get(a.definitionId)!==a.kind||a.origin==='unknown')fail();}
  else fail();
 }
 return x;
}
export function readMetadataCompanion(raw,context){return validateMetadataCompanion(parseMetadataJson(raw),context);}
