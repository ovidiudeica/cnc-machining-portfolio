// ADR-V7-001: local classified review, not authenticated approval or publication.
// No I/O, no writing, no release activation. Input must be parsed JSON.
import {assessDestination,POLICY_VERSION} from '../data/classification.mjs';
import {copyReviewJson,validateLearningReview,createWebsiteLearningReview} from '../data/public-learning-records.mjs';
import {prepareRelease} from './release-plan.mjs';
import {scanReviewPrivacy} from './privacy-validation.mjs';
export const GATE_VERSION=1;
const fail=()=>{throw Error('Classified review rejected');};
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const canonical=x=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
async function digest(x){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(x)))),b=>b.toString(16).padStart(2,'0')).join('');}
function compatible(categories,destination){
 for(const c of categories)if(!assessDestination(c,destination).allowed)fail();
}
function scan(value,options){if(!scanReviewPrivacy(value,options).clearForReview)fail();}
// Requests use a discriminated schema. Categories are derived by the adapter,
// never supplied by the caller. Website projections must be generated, not
// imported from arbitrary JSON. Source review remains local for website review.
export async function prepareClassifiedReview(input,{targets={},privateMarkers=[]}={}){
 try{
  const q=copyReviewJson(input),opts={privateMarkers:copyReviewJson(privateMarkers)};
  if(!q||!sha(q.sourceCommit)||!id(q.revision)||!['repository','website'].includes(q.destination))fail();
  const common=['version','kind','sourceCommit','revision','destination','payload'];
  if(q.version!==GATE_VERSION)fail();
  let payload,sourceDigest,lessonPlan=null,categories;
  if(q.kind==='lesson-history'){
   if(!exact(q,common))fail();
   categories=['lessons'];compatible(categories,q.destination);
   lessonPlan=await prepareRelease(q.payload,{targets,...opts});
   payload=q.payload;
  }else if(q.kind==='learning-records'){
   if(q.destination==='repository'){
    if(!exact(q,common))fail();
    categories=['curriculum','individual-attempts','assessment-history','competency-evidence'];
    compatible(categories,q.destination);
    payload=validateLearningReview(q.payload);
   }else{
    if(!exact(q,[...common,'selection','asOf']))fail();
    categories=['final-results','mastery','knowledge-retention','cnc-skills'];compatible(categories,q.destination);
    const source=validateLearningReview(q.payload);
    payload=createWebsiteLearningReview(source,q.selection,q.asOf);
    if(payload.publicationAuthorized!==false||payload.manualReviewRequired!==true||payload.results.some(r=>r.officialMastery!==false)||payload.skills.some(s=>s.practicalVerified!==false||s.certified!==false))fail();
   }
   if(q.payload.revision!==q.revision)fail();
  }else fail();
  // Scan the complete selected source as well as the destination projection.
  // Marker matches, unknown fields and known unsafe strings block review.
  // Fixed errors never echo candidate payload values.
  scan(q.payload,opts);scan(payload,opts);
  sourceDigest=await digest(q.payload);
  const identity={version:GATE_VERSION,policyVersion:POLICY_VERSION,kind:q.kind,destination:q.destination,sourceCommit:q.sourceCommit,revision:q.revision,categories,sourceDigest,
   payloadDigest:await digest(payload),lessonPlanDigest:lessonPlan?.digest??null,
   selectionDigest:q.destination==='website'&&q.kind==='learning-records'?await digest({selection:q.selection,asOf:q.asOf}):null};
  const plan={...identity,digest:await digest(identity),status:'review-required',manualReviewRequired:true,authenticatedApproval:false,publicationAuthorized:false,published:false};
  return {plan,payload};
 }catch{fail();}
}
// Match a declaration to freshly derived exact content. This is not evidence
// that an authorized human actually approved it. No caller flag can change that.
export async function matchClassifiedReview(input,declaration,options){
 try{
  const {plan}=await prepareClassifiedReview(input,options),d=copyReviewJson(declaration);
  const keys=['version','policyVersion','sourceCommit','revision','destination','digest','contentReviewed','privacyReviewed','qaPassed'];
  if(!exact(d,keys)||!['version','policyVersion','sourceCommit','revision','destination','digest'].every(k=>d[k]===plan[k])||!['contentReviewed','privacyReviewed','qaPassed'].every(k=>d[k]===true))fail();
  return {digest:plan.digest,reviewEvidenceMatched:true,authenticatedApproval:false,publicationAuthorized:false,published:false,status:'authentication-required'};
 }catch{fail();}
}
