// Internal companion only. No authority token is accepted by this version.
import {copyReviewJson,validateLearningReview} from './public-learning-records.mjs';
import {parseMetadataJson} from './learning-metadata.mjs';
import {validateMasteryIdentity} from './mastery-identity.mjs';
import {POLICY_VERSION} from './classification.mjs';
const fail=()=>{throw Error('Invalid evidence provenance');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k.split(',').sort().join(',');
const flags=()=>({officialMastery:false,practicalVerified:false,certified:false});
export async function validateEvidenceProvenance(input,review,identity){
 const x=copyReviewJson(input),r=validateLearningReview(review),i=await validateMasteryIdentity(identity,r);
 if(!exact(x,'schemaVersion,kind,policyVersion,revision,source,entries,authority,publicationAuthorized')||x.schemaVersion!==1||x.kind!=='evidence-provenance-companion'||x.policyVersion!==POLICY_VERSION||!id(x.revision)||x.authority!==null||x.publicationAuthorized!==false||!Array.isArray(x.entries))fail();
 if(!exact(x.source,'reviewRevision,curriculumRevision,identityRevision')||x.source.reviewRevision!==r.revision||x.source.curriculumRevision!==r.records.curriculumRevision||x.source.identityRevision!==i.revision)fail();
 const models=new Map(r.records.criteria.map(m=>[m.resourceId,m])),attempts=new Map(r.records.attempts.map(a=>[a.id,a])),skills=new Map(r.skills.map(s=>[s.id,s])),evidence=new Map(r.evidence.map(e=>[e.id,e])),ids=new Set(),bindings=new Set(),refs=new Set();
 for(const e of x.entries){
  if(!exact(e,'id,skillId,resourceId,versionId,criterionId,definitionDigest,attemptId,evidenceId,type,origin,verification')||!id(e.id)||ids.has(e.id)||!['theory','simulation','practical','certification'].includes(e.type)||e.verification!=='unverified')fail();
  ids.add(e.id);
  const s=skills.get(e.skillId),m=models.get(e.resourceId),v=m?.versions.find(v=>v.id===e.versionId),c=v?.criteria.find(c=>c.id===e.criterionId),a=attempts.get(e.attemptId);
  if(!s||!s.resources.includes(e.resourceId)||!c||!a||a.resourceId!==e.resourceId||a.criterionVersion!==e.versionId||e.origin!==a.origin||!Object.hasOwn(a.outcomes,c.id)||e.definitionDigest!==i.identities.find(z=>z.resourceId===e.resourceId&&z.versionId===e.versionId)?.digest)fail();
  // Certification is a distinct claim, not a criterion type or proof of passing.
  if(e.type!=='certification'&&e.type!==c.evidenceType)fail();
  if(e.evidenceId!==null){
   const b=evidence.get(e.evidenceId),kind=e.type==='certification'?'certificate':e.type;
   if(!b||b.skillId!==s.id||b.kind!==kind||refs.has(e.evidenceId))fail();
   refs.add(e.evidenceId);
  }else if(e.type==='certification')fail();
  const k=JSON.stringify([e.skillId,e.resourceId,e.versionId,e.criterionId,e.attemptId,e.type]);if(bindings.has(k))fail();bindings.add(k);
 }
 return x;
}
export async function readEvidenceProvenance(raw,review,identity){return validateEvidenceProvenance(parseMetadataJson(raw),review,identity);}
export async function projectEvidenceProvenance(input,review,identity){
 const r=validateLearningReview(review),x=await validateEvidenceProvenance(input,r,identity);
 const attempts=new Map(r.records.attempts.map(a=>[a.id,a])),models=new Map(r.records.criteria.map(m=>[m.resourceId,m])),evidence=new Map(r.evidence.map(e=>[e.id,e]));
 const entries=x.entries.map(e=>({...e,currentVersion:models.get(e.resourceId).currentVersion===e.versionId,outcome:attempts.get(e.attemptId).outcomes[e.criterionId],aiAssisted:e.evidenceId===null?null:evidence.get(e.evidenceId).aiAssisted,...flags()})).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 return {schemaVersion:1,kind:'evidence-internal-review',source:{...x.source,provenanceRevision:x.revision},scope:'selected-records-only',historicalSkillRegistry:'unavailable',entries,unmappedEvidenceIds:r.evidence.filter(e=>!entries.some(a=>a.evidenceId===e.id)).map(e=>e.id).sort(),authenticated:false,manualReviewRequired:true,publicationAuthorized:false,...flags()};
}
