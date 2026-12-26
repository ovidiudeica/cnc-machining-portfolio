// ADR-V7-001 — isolated review contract, never a publication authorization.
import {POLICY_VERSION,assessDestination} from './classification.mjs';
import {validateRecords} from '../private/records.mjs';
import {validatePrivateBundle} from '../private/private-records.mjs';
import {resultSummary} from '../private/results.mjs';
import {retentionSummary} from '../private/retention.mjs';
import {competencyEvidence} from '../private/competency.mjs';

export const LEARNING_SCHEMA_VERSION=1;
const kind='learning-records-review';
const forbidden=new Set(['__proto__','prototype','constructor']);
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!forbidden.has(x);
const iso=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys.split(',').sort().join(',');
const fail=()=>{throw Error('Invalid learning review contract');};
// Accept JSON-shaped data only. No getter evaluation, hidden fields, sparse arrays,
// prototype inheritance or unsafe keys. Parsed JSON is the supported trust boundary.
export function copyReviewJson(value){
 let nodes=0,chars=0;
 function copy(x,depth){
  if(++nodes>150000||depth>32)fail();
  if(x===null||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return x;
  if(typeof x==='string'){chars+=x.length;if(x.length>100000||chars>5*1024*1024)fail();return x;}
  if(!x||typeof x!=='object')fail();
  const a=Array.isArray(x);
  if(Object.getPrototypeOf(x)!==(a?Array.prototype:Object.prototype))fail();
  const keys=Reflect.ownKeys(x);
  if(a&&(x.length>20000||keys.length!==x.length+1))fail();
  const out=a?[]:{};
  const names=a?Array.from({length:x.length},(_,i)=>String(i)):keys;
  for(const k of names){
   if(typeof k!=='string'||forbidden.has(k)||k.includes(','))fail();
   chars+=k.length;if(chars>5*1024*1024)fail();
   const d=Object.getOwnPropertyDescriptor(x,k);
   if(!d||!d.enumerable||!Object.hasOwn(d,'value'))fail();
   out[k]=copy(d.value,depth+1);
  }
  return out;
 }
 const x=copy(value,0);
 if(new TextEncoder().encode(JSON.stringify(x)).length>5*1024*1024)fail();
 return x;
}
const repositoryCategories=Object.freeze({
 criteria:'curriculum',attempts:'individual-attempts',reviews:'assessment-history',skills:'curriculum',evidence:'competency-evidence'
});
function compatible(category,destination){
 const d=assessDestination(category,destination);
 if(!d.allowed||d.publicationAuthorized!==false)fail();
}
function validateBundle(bundle){
 const b=copyReviewJson(bundle);
 // v5 validation reuses the existing v4 criteria, outcome, retention and
 // competency validators. The encrypted format itself is never changed.
 return validatePrivateBundle(b);
}
function envelope(b,revision){
 if(!id(revision))fail();
 for(const c of Object.values(repositoryCategories))compatible(c,'repository');
 return {schemaVersion:LEARNING_SCHEMA_VERSION,kind,policyVersion:POLICY_VERSION,revision,
  destination:'repository',records:b.records,reviews:b.reviews,skills:b.skills,evidence:b.evidence};
}
export function validateLearningReview(input){
 const x=copyReviewJson(input);
 if(!exact(x,'schemaVersion,kind,policyVersion,revision,destination,records,reviews,skills,evidence')||
 x.schemaVersion!==LEARNING_SCHEMA_VERSION||x.kind!==kind||x.policyVersion!==POLICY_VERSION||x.destination!=='repository'||!id(x.revision))fail();
 const records=validateRecords(x.records);
 const b=validateBundle({version:5,records,reviews:x.reviews,skills:x.skills,evidence:x.evidence});
 return envelope(b,x.revision);
}
const selectionKeys='criteria,attempts,reviews,skills,evidence';
function choose(rows,ids,key='id'){
 if(!Array.isArray(ids)||ids.length>20000||!ids.every(id)||new Set(ids).size!==ids.length)fail();
 const lookup=new Map(rows.map(x=>[x[key],x]));
 if(ids.some(k=>!lookup.has(k)))fail();
 return ids.map(k=>lookup.get(k));
}
// Explicit selection, including dependencies. No implicit inclusion of other
// private records, no filtering away broken references, no invented mappings.
// Selecting a criterion resource includes ALL its versioned definitions.
export function createLearningReview(bundle,selection,revision){
 const b=validateBundle(bundle),s=copyReviewJson(selection);
 if(!exact(s,selectionKeys))fail();
 const selected={version:5,records:{version:4,curriculumRevision:b.records.curriculumRevision,
  criteria:choose(b.records.criteria,s.criteria,'resourceId'),attempts:choose(b.records.attempts,s.attempts)},
  reviews:choose(b.reviews,s.reviews),skills:choose(b.skills,s.skills),evidence:choose(b.evidence,s.evidence)};
 return validateLearningReview(envelope(selected,revision));
}
function resultRow(r){
 if(!r)return null;
 return {id:r.id,at:r.at,criterionVersion:r.criterionVersion,origin:r.origin,
  correct:r.correct,required:r.required,complete:r.complete,status:r.status==='mastered'?'criteria-met-unverified':r.status,verification:'unverified'};
}
// Derive an allowlisted WEBSITE REVIEW from selected repository review data.
// It describes the selected records only, never overall learning progress.
// The returned object is not an approved snapshot, and contains no raw
// outcome maps, detailed attempts, evidence references or journal text.
export function createWebsiteLearningReview(input,selection,asOf){
 const x=validateLearningReview(input),s=copyReviewJson(selection);
 if(!iso(asOf)||!exact(s,'results,retention,skills')||x.records.attempts.some(a=>a.at>asOf)||x.reviews.some(r=>r.at>asOf))fail();
 compatible('final-results','website');compatible('mastery','website');
 compatible('knowledge-retention','website');compatible('cnc-skills','website');
 const resources=choose(x.records.criteria,s.results,'resourceId');
 const retentionResources=choose(x.records.criteria,s.retention,'resourceId');
 const skillRows=choose(x.skills,s.skills);
 const results=resources.map(c=>{
  const r=resultSummary(x.records,c.resourceId);
  return {resourceId:c.resourceId,currentVersion:r.currentVersion,
   bestResult:resultRow(r.bestResult),latestResult:resultRow(r.latestResult),
   latestAttempt:resultRow(r.latestAttempt),masteryCandidate:r.masteryCandidate,officialMastery:false};
 });
 const retention=retentionSummary(x.records,x.reviews,asOf);
 const retentionRows=retentionResources.map(c=>{
  const r=retention.schedule.find(v=>v.id===c.resourceId);
  return {resourceId:c.resourceId,retention:r?.retention??'not-reviewed',
   reviewedAt:r?.baselineOnly?null:r?.reviewedAt??null,due:r?.due??null,
   reviewCount:r?.reviewCount??0,verification:'unverified'};
 });
 const competency=competencyEvidence(x.records,x.skills,x.evidence);
 const skills=skillRows.map(s=>{
  const v=competency.find(r=>r.id===s.id);
  return {id:s.id,theoryCandidate:v.theoryCandidate,simulationCandidate:v.simulationCandidate,
   practicalVerified:false,certified:false,verification:'unverified'};
 });
 return {schemaVersion:LEARNING_SCHEMA_VERSION,kind:'website-learning-review',policyVersion:POLICY_VERSION,
  sourceRevision:x.revision,curriculumRevision:x.records.curriculumRevision,asOf,
  scope:'selected-records-only',manualReviewRequired:true,publicationAuthorized:false,results,retention:retentionRows,skills};
}
// Only fixed metadata in reports. No approval can be represented by this API.
export function inspectLearningReview(input){
 try{validateLearningReview(input);return {eligibleForReview:true,manualReviewRequired:true,publicationAuthorized:false,code:'structural-review-required'};}
 catch{return {eligibleForReview:false,manualReviewRequired:true,publicationAuthorized:false,code:'invalid-learning-review'};}
}
