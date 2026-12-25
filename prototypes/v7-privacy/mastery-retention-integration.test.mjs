import test from 'node:test';
import assert from 'node:assert/strict';
import {createLearningReview,createWebsiteLearningReview} from '../../candidate-v7/assets/data/public-learning-records.mjs';
import {createMasteryIdentity,validateMasteryIdentity,compareMasteryIdentity,projectMasteryTruth} from '../../candidate-v7/assets/data/mastery-identity.mjs';
import {aggregateCurriculum} from '../../candidate-v7/assets/data/curriculum-hierarchy.mjs';
import {projectEvidenceProvenance} from '../../candidate-v7/assets/data/evidence-provenance.mjs';
import {evaluateBoundRetention,evaluateRetentionPolicy} from '../../candidate-v7/assets/data/retention-policy.mjs';
import {sealPrivateBundle,openPrivateBundle,privateSession} from '../../candidate-v7/assets/private/private-records.mjs';
import {POLICY_VERSION} from '../../candidate-v7/assets/data/classification.mjs';
import catalog from '../../candidate-v7/assets/v7-training/catalog.mjs';
const at='2026-01-01T00:00:00.000Z',now='2026-01-05T00:00:00.000Z';
const flags=x=>{for(const k of ['officialMastery','practicalVerified','certified','authenticated','publicationAuthorized'])if(Object.hasOwn(x,k))assert.equal(x[k],false);};
function fixture(){
 const criteria=[{resourceId:'r',currentVersion:'v2',versions:['v1','v2'].map(id=>({id,criteria:[{id:'c',required:true,evidenceType:'theory'}]}))}];
 const attempts=[['a','v2',true],['b','v2',false],['c','v2',null],['d','v1',true]].map(([id,criterionVersion,outcome])=>({id,resourceId:'r',criterionVersion,at,outcomes:outcome===null?{}:{c:outcome},origin:'chatgpt-reviewed'}));
 const reviews=[{id:'review-fail',resourceId:'r',criterionVersion:'v2',at,outcomes:{c:false}}];
 const b={version:5,records:{version:4,curriculumRevision:'c',criteria,attempts},reviews,skills:[{id:'s',resources:['r']}],evidence:[]};
 const selection={criteria:['r'],attempts:attempts.map(a=>a.id),reviews:['review-fail'],skills:['s'],evidence:[]};
 const policy={schemaVersion:1,kind:'retention-policy-companion',policyVersion:POLICY_VERSION,revision:'p',curriculumRevision:'c',asOf:now,reviews};
 return {b,selection,policy};
}
test('MRTI-01 encrypted selection joins truth hierarchy evidence and retention without authority',async()=>{
 const f=fixture(),before=structuredClone(f),pw='synthetic-integration-only',raw=await sealPrivateBundle(f.b,pw),opened=await openPrivateBundle(raw,pw);
 assert.deepEqual(opened,f.b);
 const r=createLearningReview(opened,f.selection,'review'),i=await createMasteryIdentity(r,'identity'),t=await projectMasteryTruth(i,r,now),s=t.resources[0];
 assert.deepEqual([s.bestResult.id,s.latestResult.id,s.latestAttempt.id,s.latestOverallAttempt.id],['a','b','c','d']);assert.equal(s.masteryCandidate,true);assert.equal(s.history.length,4);
 const definitions=[{id:'synthetic-a',kind:'exercise'}],nodes=[{id:'s',kind:'stage',definitionId:'STAGE-01',activityCoverage:null},{id:'m',kind:'module',definitionId:'intro',activityCoverage:null},{id:'l',kind:'lesson',definitionId:'intro-intro',activityCoverage:'declared-complete'},{id:'a',kind:'activity',definitionId:'synthetic-a',activityCoverage:null}];
 const h={schemaVersion:1,kind:'curriculum-hierarchy-companion',revision:'h',catalogRevision:catalog.sourceRevision,definitionRevision:'d',nodes,edges:[['s','m'],['m','l'],['l','a']].map(([parentId,childId])=>({parentId,childId,requirement:'required'})),publicationAuthorized:false};
 const metadata={schemaVersion:1,kind:'learning-metadata-companion',policyVersion:POLICY_VERSION,revision:'m',source:{reviewRevision:'review',curriculumRevision:'c',definitionRevision:'d'},activities:[{id:'map',resourceId:'r',kind:'exercise',definitionId:'synthetic-a',mappingStatus:'declared',origin:'chatgpt-reviewed',verification:'unverified'}],manualReviewRequired:true,publicationAuthorized:false};
 const g=await aggregateCurriculum(h,metadata,{review:r,definitions,definitionRevision:'d'},i,now);
 assert.equal(g.rows.find(x=>x.id==='l').status,'criteria-met-unverified');assert.equal(g.global.status,'unavailable');
 const p={schemaVersion:1,kind:'evidence-provenance-companion',policyVersion:POLICY_VERSION,revision:'e',source:{reviewRevision:'review',curriculumRevision:'c',identityRevision:'identity'},entries:[{id:'entry',skillId:'s',resourceId:'r',versionId:'v2',criterionId:'c',definitionDigest:i.identities.find(x=>x.versionId==='v2').digest,attemptId:'a',evidenceId:null,type:'theory',origin:'chatgpt-reviewed',verification:'unverified'}],authority:null,publicationAuthorized:false};
 const e=await projectEvidenceProvenance(p,r,i),q=evaluateRetentionPolicy(f.policy,r.records);
 assert.equal(e.entries[0].outcome,true);assert.equal(q.rows[0].masteryCandidate,true);assert.equal(q.rows[0].streak,0);assert.equal(q.rows[0].intervalDays,1);assert.equal(q.rows[0].history.length,1);assert.deepEqual(q.queue.map(x=>x.reason),['incomplete-attempt','failed-review','due-review']);
 for(const x of [t,s,g,...g.rows,e,...e.entries,q,...q.rows])flags(x);
 const w=createWebsiteLearningReview(r,{results:['r'],retention:['r'],skills:['s']},now);assert.doesNotMatch(JSON.stringify(w),/"outcomes"|"definitionDigest"|"evidenceId"|"history"/);flags(w);assert.deepEqual(f,before);
 const session=privateSession();assert.equal(await session.unlock(raw,pw),true);assert.deepEqual(session.snapshot(),f.b);session.lock();assert.equal(session.snapshot(),null);
});
test('MRTI-02 digest boundary rejects changed definition before retention; direct policy remains unbound',async()=>{
 const f=fixture(),r=createLearningReview(f.b,f.selection,'review'),i=await createMasteryIdentity(r,'identity');
 const changed=structuredClone(r);changed.records.criteria[0].versions[1].criteria[0].evidenceType='simulation';
 const j=await createMasteryIdentity(changed,'identity');
 await assert.rejects(validateMasteryIdentity(i,changed));await assert.rejects(compareMasteryIdentity(i,r,j,changed));
 const checked=async(review,identity)=>{await validateMasteryIdentity(identity,review);return evaluateRetentionPolicy(f.policy,review.records);};
 assert.deepEqual(await checked(r,i),evaluateRetentionPolicy(f.policy,r.records));await assert.rejects(checked(changed,i));
 // Direct retention accepts a structurally valid changed definition: no digest field in its contract.
 assert.equal(evaluateRetentionPolicy(f.policy,changed.records).rows[0].history.length,1);
});

test('RIR05 bound retention rejects definition drift and omitted reviews',async()=>{
 const f=fixture(),r=createLearningReview(f.b,f.selection,'review'),i=await createMasteryIdentity(r,'identity');
 const result=await evaluateBoundRetention(f.policy,r,i);assert.equal(result.source.identityRevision,'identity');assert.deepEqual(result.rows,evaluateRetentionPolicy(f.policy,r.records).rows);flags(result);
 const changed=structuredClone(r);changed.records.criteria[0].versions[1].criteria[0].evidenceType='simulation';await assert.rejects(evaluateBoundRetention(f.policy,changed,i));
 await assert.rejects(evaluateBoundRetention({...f.policy,reviews:[]},r,i));
});

test('private bundle snapshot rejects accessors and non-JSON fields before encryption',async()=>{
 for(const path of ['../../candidate-v7/assets/private/private-records.mjs','../v7-mastery/private-records.mjs']){
  const {validatePrivateBundle,sealPrivateBundle}=await import(path);
  const valid=fixture().b;assert.deepEqual(validatePrivateBundle(valid),valid);
  let reads=0;const getter=fixture().b;
  Object.defineProperty(getter.records,'curriculumRevision',{enumerable:true,get(){reads++;return 'c';}});
  assert.throws(()=>validatePrivateBundle(getter),/Invalid JSON descriptor/);
  await assert.rejects(sealPrivateBundle(getter,'synthetic-integration-only'),/Invalid JSON descriptor/);
  assert.equal(reads,0);
  for(const mutate of [
   b=>Object.defineProperty(b,'hidden',{value:true}),
   b=>b[Symbol('hidden')]=true,
   b=>b.evidence.extra=true,
   b=>b.evidence.length=1,
   b=>Object.setPrototypeOf(b.evidence,{}),
   b=>b.records['version,curriculumRevision']=4
  ]){const b=fixture().b;mutate(b);assert.throws(()=>validatePrivateBundle(b));}
 }
});
