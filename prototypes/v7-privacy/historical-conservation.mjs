// In-memory synthetic conservation only. No storage, migration writer or approval.
import {copyReviewJson} from '../../candidate-v7/assets/data/public-learning-records.mjs';
import {parseMetadataJson} from '../../candidate-v7/assets/data/learning-metadata.mjs';
import {POLICY_VERSION,classifyCategory,assessDestination} from '../../candidate-v7/assets/data/classification.mjs';
import {validateManifest} from './migration-vault.mjs';
import {validateBrowserBackup} from './browser-backup.mjs';
const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k.split(',').sort().join(',');
const fail=()=>{throw Error('Invalid historical conservation input');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x);
const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const cmp=(a,b)=>a<b?-1:a>b?1:0;
function category(kind,key){
 if(kind==='v2'&&key[0]==='journal')return 'technical-journal';
 if(kind==='schema1'&&key.endsWith(':notes'))return 'confidential-notes';
 // Mistakes can contain individual answers; conservatively restrict, not publish.
 if(kind==='schema1'&&key.endsWith(':mistakes'))return 'confidential-notes';
 return null;
}
export function conserveHistorical(input){
 // Browser raw text is validated separately to preserve exact whitespace and encoding.
 if(!exact(input,'schemaVersion,kind,sourceRevision,manifest,browserRaw'))fail();
 const raw=Object.getOwnPropertyDescriptor(input,'browserRaw');
 if(!raw?.enumerable||!Object.hasOwn(raw,'value')||typeof raw.value!=='string')fail();
 const rest={};
 for(const k of ['schemaVersion','kind','sourceRevision','manifest']){const d=Object.getOwnPropertyDescriptor(input,k);if(!d?.enumerable||!Object.hasOwn(d,'value'))fail();rest[k]=d.value;}
 if(Reflect.ownKeys(input).length!==5||Object.getPrototypeOf(input)!==Object.prototype)fail();
 const x=copyReviewJson(rest);
 if(x.schemaVersion!==1||x.kind!=='synthetic-historical-conservation'||!id(x.sourceRevision))fail();
 validateManifest(x.manifest);
 parseMetadataJson(raw.value);
 const b=validateBrowserBackup(raw.value);
 const rows=[];
 const add=(kind,key,value)=>{const c=category(kind,key);rows.push({identity:canonical([kind,key]),sourceKind:kind,sourceKey:key,value,origin:'legacy-unverified',verification:'unverified',mappingStatus:'unresolved',category:c,classification:c?classifyCategory(c):'D07'});};
 for(const e of x.manifest.legacyEvidence)add('v2',e.path,e.value);
 for(const [k,v] of b.records)add('schema1',k,v);
 rows.sort((a,b)=>cmp(a.identity,b.identity));
 return {schemaVersion:1,kind:'historical-conservation-review',policyVersion:POLICY_VERSION,sourceRevision:x.sourceRevision,manifest:x.manifest,browserRaw:raw.value,rows,manualReviewRequired:true,publicationAuthorized:false};
}
export function recoverHistorical(input){
 const x=conserveHistorical(input);
 return {manifest:x.manifest,browserRaw:x.browserRaw};
}
export function reconcileHistorical(before,after){
 const a=conserveHistorical(before),b=conserveHistorical(after);
 if(a.sourceRevision!==b.sourceRevision)fail();
 const left=new Map(a.rows.map(r=>[r.identity,r])),right=new Map(b.rows.map(r=>[r.identity,r]));
 const differences=[];
 for(const key of [...new Set([...left.keys(),...right.keys()])].sort(cmp)){
  const l=left.get(key),r=right.get(key);
  const status=!l?'added':!r?'missing':canonical(l.value)!==canonical(r.value)?'changed':'unchanged';
  differences.push({identity:key,status,mappingStatus:'unresolved'});
 }
 const counts={missing:0,changed:0,added:0,unchanged:0};
 for(const d of differences)counts[d.status]++;
 const exactBrowserText=a.browserRaw===b.browserRaw,exactManifest=canonical(a.manifest)===canonical(b.manifest);
 return {schemaVersion:1,kind:'historical-reconciliation-report',sourceRevision:a.sourceRevision,counts,differences,exactBrowserText,exactManifest,conservationStatus:counts.missing||counts.changed||counts.added||!exactBrowserText||!exactManifest?'differences-detected':'conserved',reconciliationStatus:'incomplete',unresolvedCount:b.rows.length,manualReviewRequired:true,publicationAuthorized:false};
}

// Explicit review destinations; unresolved rows remain conserved, never migrated.
export function conservationDestinations(input){
 const r=conserveHistorical(input);
 return {schemaVersion:1,sourceRevision:r.sourceRevision,rows:r.rows.map(x=>({identity:x.identity,classification:x.classification,mappingStatus:'unresolved',reviewDestination:x.category==='technical-journal'?'repository':x.category==='confidential-notes'?'restricted-archive':null})).map(x=>{const source=r.rows.find(y=>y.identity===x.identity);if(x.reviewDestination&&!assessDestination(source.category,x.reviewDestination).allowed)fail();return x;}),manualReviewRequired:true,publicationAuthorized:false,migrationAuthorized:false};
}
