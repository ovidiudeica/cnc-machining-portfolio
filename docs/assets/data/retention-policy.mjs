// Internal companion; no persistence or authority. UTC policy v1.
import {copyReviewJson} from './public-learning-records.mjs';
import {parseMetadataJson} from './learning-metadata.mjs';
import {validateRecords} from '../private/records.mjs';
import {evaluateCriteria} from '../private/criteria.mjs';
import {validateMasteryIdentity} from './mastery-identity.mjs';
import {validateLearningReview} from './public-learning-records.mjs';
import {POLICY_VERSION} from './classification.mjs';
const fail=()=>{throw Error('Invalid retention policy input');};
const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k.split(',').sort().join(',');
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const iso=x=>typeof x==='string'&&/^\d{4}-/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const order=(a,b)=>cmp(a.at,b.at)||cmp(a.id,b.id);
const intervals=Object.freeze([1,3,7,14,30]);
const flags=()=>({officialMastery:false,practicalVerified:false,certified:false});
export function evaluateRetentionPolicy(input,records){
 const x=copyReviewJson({input,records}),p=x.input,m=validateRecords(x.records);
 if(!exact(p,'schemaVersion,kind,policyVersion,revision,curriculumRevision,asOf,reviews')||p.schemaVersion!==1||p.kind!=='retention-policy-companion'||p.policyVersion!==POLICY_VERSION||!id(p.revision)||p.curriculumRevision!==m.curriculumRevision||!iso(p.asOf)||!Array.isArray(p.reviews))fail();
 const models=new Map(m.criteria.map(c=>[c.resourceId,c])),groups=new Map(m.criteria.map(c=>[c.resourceId,{attempts:[],reviews:[]}]));
 const seen=new Set();
 for(const a of m.attempts){if(!iso(a.at)||a.at>p.asOf)fail();const e=evaluateCriteria(models.get(a.resourceId),{resourceId:a.resourceId,criterionVersion:a.criterionVersion,outcomes:a.outcomes});groups.get(a.resourceId).attempts.push({...a,...e,candidate:e.eligibleForCurrentMastery&&a.origin==='chatgpt-reviewed'});}
 for(const r of p.reviews){
  if(!exact(r,'id,resourceId,criterionVersion,at,outcomes')||!id(r.id)||seen.has(r.id)||!iso(r.at)||r.at>p.asOf||!models.has(r.resourceId))fail();
  seen.add(r.id);const e=evaluateCriteria(models.get(r.resourceId),{resourceId:r.resourceId,criterionVersion:r.criterionVersion,outcomes:r.outcomes});if(!e.complete)fail();
  groups.get(r.resourceId).reviews.push({...r,...e,origin:'unknown',verification:'unverified'});
 }
 const rows=[],queue=[];
 for(const resourceId of [...models.keys()].sort(cmp)){
  const g=groups.get(resourceId),attempts=g.attempts.sort(order),history=g.reviews.sort(order),current=attempts.filter(a=>a.current),latest=current.at(-1),anchor=current.find(a=>a.candidate);
  const eligible=anchor?history.filter(r=>r.current&&r.at>=anchor.at):[];
  let streak=0,lastFailed=false;
  for(let i=0;i<eligible.length;){let j=i+1;while(j<eligible.length&&eligible[j].at===eligible[i].at)j++;lastFailed=eligible.slice(i,j).some(r=>r.correct!==r.required);streak=lastFailed?0:Math.min(4,streak+1);i=j;}
  const last=eligible.at(-1),base=last?.at??anchor?.at??null;
  let due=null;if(base!==null){due=new Date(Date.parse(base)+intervals[streak]*86400000).toISOString();if(!iso(due))fail();}
  const reasons=[];if(latest&&!latest.complete)reasons.push('incomplete-attempt');if(latest?.complete&&latest.correct!==latest.required)reasons.push('failed-attempt');if(lastFailed)reasons.push('failed-review');
  // Without a baseline, current-version review failures still require improvement, not scheduling.
  if(!anchor){const currentReviews=history.filter(r=>r.current),lastAt=currentReviews.at(-1)?.at;if(currentReviews.some(r=>r.at===lastAt&&r.correct!==r.required))reasons.push('failed-review');}if(due!==null&&due<=p.asOf)reasons.push('due-review');
  for(const reason of reasons)queue.push({resourceId,reason,due:reason==='due-review'?due:null});
  rows.push({resourceId,currentVersion:models.get(resourceId).currentVersion,status:!anchor?'unavailable':last?'reviewed-unverified':'baseline-only',baselineAt:anchor?.at??null,reviewedAt:last?.at??null,due,streak,intervalDays:anchor?intervals[streak]:null,reviewCount:eligible.length,history,masteryCandidate:!!anchor,...flags()});
 }
 return {schemaVersion:1,kind:'retention-internal-review',source:{curriculumRevision:m.curriculumRevision,revision:p.revision},asOf:p.asOf,scope:'selected-records-only',rows,queue,authenticated:false,publicationAuthorized:false,...flags()};
}
export function readRetentionPolicy(raw,records){return evaluateRetentionPolicy(parseMetadataJson(raw),records);}

// Bound internal projection: reject changed definitions and mismatched review selections.
export async function evaluateBoundRetention(input,review,identity){
 const r=validateLearningReview(review),p=copyReviewJson(input);
 const i=await validateMasteryIdentity(identity,r);
 if(JSON.stringify(p.reviews)!==JSON.stringify(r.reviews))fail();
 const result=evaluateRetentionPolicy(p,r.records);
 return {...result,source:{...result.source,reviewRevision:r.revision,identityRevision:i.revision}};
}
