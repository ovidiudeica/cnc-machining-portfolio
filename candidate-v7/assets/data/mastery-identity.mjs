// Isolated internal companion. Digests identify definitions, never authenticate them.
import {copyReviewJson,validateLearningReview} from './public-learning-records.mjs';
import {parseMetadataJson} from './learning-metadata.mjs';
import {POLICY_VERSION} from './classification.mjs';
import {resultSummary} from '../private/results.mjs';
const fail=()=>{throw Error('Invalid mastery identity');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k.split(',').sort().join(',');
const iso=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const key=(r,v)=>JSON.stringify([r,v]);
const canonical=x=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(x)))),b=>b.toString(16).padStart(2,'0')).join('');
const order=(a,b)=>a.resourceId<b.resourceId?-1:a.resourceId>b.resourceId?1:a.versionId<b.versionId?-1:a.versionId>b.versionId?1:0;
async function identities(r){
 const rows=[];
 for(const m of r.records.criteria)for(const v of m.versions)rows.push({resourceId:m.resourceId,versionId:v.id,digest:await digest({resourceId:m.resourceId,versionId:v.id,criteria:[...v.criteria].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)})});
 return rows.sort(order);
}
export async function createMasteryIdentity(review,revision){
 const r=validateLearningReview(review);if(!id(revision))fail();
 return copyReviewJson({schemaVersion:1,kind:'mastery-identity-companion',policyVersion:POLICY_VERSION,revision,source:{reviewRevision:r.revision,curriculumRevision:r.records.curriculumRevision},identities:await identities(r),manualReviewRequired:true,publicationAuthorized:false});
}
export async function validateMasteryIdentity(input,review){
 const x=copyReviewJson(input);
 if(!exact(x,'schemaVersion,kind,policyVersion,revision,source,identities,manualReviewRequired,publicationAuthorized')||!Array.isArray(x.identities))fail();
 const expected=await createMasteryIdentity(review,x.revision);
 if(canonical(x)!==canonical(expected))fail();
 return x;
}
export async function readMasteryIdentity(raw,review){return validateMasteryIdentity(parseMetadataJson(raw),review);}
export async function compareMasteryIdentity(previous,previousReview,current,currentReview){
 const a=await validateMasteryIdentity(previous,previousReview),b=await validateMasteryIdentity(current,currentReview);
 const old=new Map(a.identities.map(x=>[key(x.resourceId,x.versionId),x.digest]));
 const next=new Map(b.identities.map(x=>[key(x.resourceId,x.versionId),x.digest]));
 for(const [k,v] of next)if(old.has(k)&&old.get(k)!==v)fail();
 return {unchanged:b.identities.filter(x=>old.has(key(x.resourceId,x.versionId))),added:b.identities.filter(x=>!old.has(key(x.resourceId,x.versionId))),missing:a.identities.filter(x=>!next.has(key(x.resourceId,x.versionId))),authenticated:false};
}
export async function projectMasteryTruth(input,review,asOf){
 const r=validateLearningReview(review),x=await validateMasteryIdentity(input,r);
 if(!iso(asOf)||r.records.attempts.some(a=>a.at>asOf)||r.reviews.some(a=>a.at>asOf))fail();
 const row=a=>a===null?null:{...a,status:a.status==='mastered'?'criteria-met-unverified':a.status};
 const resources=r.records.criteria.map(m=>{
  const s=resultSummary(r.records,m.resourceId);
  return {...s,bestResult:row(s.bestResult),latestResult:row(s.latestResult),latestAttempt:row(s.latestAttempt),latestOverallAttempt:row(s.latestOverallAttempt),history:s.history.map(row),historicalResults:s.historicalResults.map(row),officialMastery:false,practicalVerified:false,certified:false};
 });
 return {schemaVersion:1,kind:'mastery-truth-review',source:{...x.source,identityRevision:x.revision},asOf,scope:'selected-records-only',resources,authenticated:false,manualReviewRequired:true,publicationAuthorized:false};
}
