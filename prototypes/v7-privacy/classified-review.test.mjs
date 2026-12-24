import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../../candidate-v7/assets/v7-training/catalog.mjs';
import {createLearningReview} from '../../candidate-v7/assets/data/public-learning-records.mjs';
import {prepareClassifiedReview,matchClassifiedReview} from '../../candidate-v7/assets/publication/classified-review.mjs';
import {prepareRelease} from '../../candidate-v7/assets/publication/release-plan.mjs';
const sourceCommit='a'.repeat(40),at='2026-01-01T00:00:00.000Z',asOf='2026-01-05T00:00:00.000Z';
const pair=s=>({en:s,ro:s+' RO'});
const stage=catalog.stages[0],mod=catalog.modules.find(m=>m.id===stage.moduleIds[0]),lesson=mod.lessons[0];
const lessonFixture=()=>({schemaVersion:1,kind:'public-lesson',lessonId:lesson.id,moduleId:mod.id,stageId:stage.id,revision:'synthetic-v1',previousRevision:null,title:lesson.title,sections:{theory:[{id:'b1',title:pair('Synthetic heading'),body:pair('Synthetic text')}],'visual-lab':[{id:'b1',title:pair('Synthetic visual'),body:pair('Synthetic text')}],exercises:[{id:'e1',question:pair('Question'),modelAnswer:pair('Answer')}],assessment:[{id:'a1',question:pair('Question'),required:true,evidenceType:'theory'}],revision:[{id:'e1',question:pair('Review question'),modelAnswer:pair('Answer')}],references:[{id:'r1',title:pair('Reference'),url:'https://example.org/'}]},searchTerms:[pair('synthetic')],links:[]});
const lessonRequest=()=>({version:1,kind:'lesson-history',sourceCommit,revision:'synthetic-release',destination:'website',payload:[lessonFixture()]});
const learning=()=>createLearningReview({version:5,records:{version:4,curriculumRevision:'synthetic-curriculum',criteria:[{resourceId:'synthetic-resource',currentVersion:'v1',versions:[{id:'v1',criteria:[{id:'c1',required:true,evidenceType:'theory'}]}]}],attempts:[{id:'synthetic-attempt',resourceId:'synthetic-resource',criterionVersion:'v1',at,outcomes:{c1:true},origin:'chatgpt-reviewed'}]},reviews:[],skills:[{id:'synthetic-skill',resources:['synthetic-resource']}],evidence:[{id:'synthetic-evidence',skillId:'synthetic-skill',kind:'practical',reference:'SYNTHETIC-REFERENCE',aiAssisted:true}]},{criteria:['synthetic-resource'],attempts:['synthetic-attempt'],reviews:[],skills:['synthetic-skill'],evidence:['synthetic-evidence']},'synthetic-review');
const repoRequest=()=>({version:1,kind:'learning-records',sourceCommit,revision:'synthetic-review',destination:'repository',payload:learning()});
const webRequest=()=>({...repoRequest(),destination:'website',selection:{results:['synthetic-resource'],retention:['synthetic-resource'],skills:['synthetic-skill']},asOf});
const declare=p=>({version:p.version,policyVersion:p.policyVersion,sourceCommit:p.sourceCommit,revision:p.revision,destination:p.destination,digest:p.digest,contentReviewed:true,privacyReviewed:true,qaPassed:true});
const reject=q=>assert.rejects(prepareClassifiedReview(q),/^Error: Classified review rejected$/);
test('PG-01 lesson adapter preserves existing release digest',async()=>{const q=lessonRequest(),r=await prepareClassifiedReview(q);assert.equal(r.plan.lessonPlanDigest,(await prepareRelease(q.payload)).digest);assert.equal(r.plan.categories[0],'lessons');assert.equal(r.plan.publicationAuthorized,false);});
test('PG-02 repository evidence uses validated v1 contract',async()=>{const q=repoRequest(),r=await prepareClassifiedReview(q);assert.deepEqual(r.payload,q.payload);assert.ok(r.plan.categories.includes('competency-evidence'));assert.equal(r.plan.destination,'repository');});
test('PG-03 website evidence derived, no raw D03 details',async()=>{const r=await prepareClassifiedReview(webRequest()),s=JSON.stringify(r.payload);for(const v of ['outcomes','SYNTHETIC-REFERENCE','synthetic-evidence'])assert.ok(!s.includes(v));assert.equal(r.payload.results[0].officialMastery,false);assert.equal(r.payload.skills[0].practicalVerified,false);assert.equal(r.plan.publicationAuthorized,false);});
test('PG-04 unknown types and caller classification rejected',async()=>{await reject({...repoRequest(),kind:'unknown'});await reject({...repoRequest(),classification:'D01'});});
test('PG-05 direct other destinations denied',async()=>{for(const destination of ['search-index','linkedin','browser','restricted-archive','unknown'])await reject({...repoRequest(),destination});});
test('PG-06 raw review cannot enter website without selection',async()=>{await reject({...repoRequest(),destination:'website'});});
test('PG-07 arbitrary website projection cannot be substituted',async()=>{const p=(await prepareClassifiedReview(webRequest())).payload;await reject({...webRequest(),payload:p});});
test('PG-08 unknown nested field blocked',async()=>{const q=repoRequest();q.payload.records.attempts[0].privateNotes='SYNTHETIC';await reject(q);});
test('PG-09 unsafe key and comma key blocked',async()=>{const q=repoRequest();q.payload.records.attempts[0].outcomes=JSON.parse('{"__proto__":true}');await reject(q);const r=lessonRequest();r.payload[0].sections.theory[0]['body,id']='SYNTHETIC';await reject(r);});
test('PG-10 nested accessor not invoked',async()=>{const q=lessonRequest();let called=false;Object.defineProperty(q.payload[0].title,'en',{enumerable:true,get(){called=true;return 'Synthetic';}});await reject(q);assert.equal(called,false);});
test('PG-11 credentials and private markers blocked recursively',async()=>{const q=repoRequest();q.payload.evidence[0].reference='password: SYNTHETIC';await reject(q);const r=webRequest();await assert.rejects(prepareClassifiedReview(r,{privateMarkers:['SYNTHETIC-REFERENCE']}));});
test('PG-12 lesson privacy checks retained',async()=>{const q=lessonRequest();q.payload[0].sections.references[0].url='https://example.org/?synthetic=1';await reject(q);});
test('PG-13 identity revision and commit validated',async()=>{await reject({...repoRequest(),revision:'wrong'});await reject({...repoRequest(),sourceCommit:'not-sha'});await reject({...repoRequest(),version:2});});
test('PG-14 deterministic canonical digest and content binding',async()=>{const q=repoRequest(),a=await prepareClassifiedReview(q),b=await prepareClassifiedReview(q);assert.deepEqual(a,b);q.payload.evidence[0].reference='SYNTHETIC-CHANGED';const c=await prepareClassifiedReview(q);assert.notEqual(a.plan.digest,c.plan.digest);});
test('PG-15 destination and source commit bind identity',async()=>{const a=await prepareClassifiedReview(repoRequest()),b=await prepareClassifiedReview(webRequest()),c=await prepareClassifiedReview({...repoRequest(),sourceCommit:'b'.repeat(40)});assert.notEqual(a.plan.digest,b.plan.digest);assert.notEqual(a.plan.digest,c.plan.digest);});
test('PG-16 hidden source difference changes website review digest',async()=>{const q=webRequest(),a=await prepareClassifiedReview(q);q.payload.evidence[0].reference='SYNTHETIC-CHANGED';const b=await prepareClassifiedReview(q);assert.deepEqual(a.payload,b.payload);assert.notEqual(a.plan.digest,b.plan.digest);});
test('PG-17 selection and asOf bound',async()=>{const q=webRequest(),a=await prepareClassifiedReview(q);q.selection.retention=[];const b=await prepareClassifiedReview(q);assert.notEqual(a.plan.digest,b.plan.digest);q.asOf='2026-01-06T00:00:00.000Z';assert.notEqual(b.plan.digest,(await prepareClassifiedReview(q)).plan.digest);});
test('PG-18 matching declaration never authenticates',async()=>{const q=webRequest(),{plan}=await prepareClassifiedReview(q),r=await matchClassifiedReview(q,declare(plan));assert.equal(r.reviewEvidenceMatched,true);assert.equal(r.authenticatedApproval,false);assert.equal(r.publicationAuthorized,false);assert.equal(r.published,false);});
test('PG-19 missing or false declarations denied',async()=>{const q=repoRequest(),d=declare((await prepareClassifiedReview(q)).plan);await assert.rejects(matchClassifiedReview(q,null));await assert.rejects(matchClassifiedReview(q,{...d,privacyReviewed:false}));});
test('PG-20 forged authentication and publish flags rejected',async()=>{const q=repoRequest(),d=declare((await prepareClassifiedReview(q)).plan);for(const key of ['authenticatedApproval','publicationAuthorized','published'])await assert.rejects(matchClassifiedReview(q,{...d,[key]:true}));});
test('PG-21 declaration cannot transfer destination policy revision or content',async()=>{const q=repoRequest(),d=declare((await prepareClassifiedReview(q)).plan);for(const key of ['policyVersion','revision','destination','sourceCommit','digest'])await assert.rejects(matchClassifiedReview(q,{...d,[key]:'wrong'}));q.payload.evidence[0].reference='SYNTHETIC-CHANGED';await assert.rejects(matchClassifiedReview(q,d));});
test('PG-22 source and output are independent',async()=>{const q=repoRequest(),before=structuredClone(q),r=await prepareClassifiedReview(q);assert.deepEqual(q,before);r.payload.evidence[0].reference='SYNTHETIC-CHANGED';assert.deepEqual(q,before);});

import {createHash} from 'node:crypto';
import {inspectIntegratedExposure} from '../../candidate-v7/tools/exposure-integration.mjs';
import {prepareReviewIdentity} from '../../candidate-v7/assets/publication/review-identity.mjs';
import {transition,publicationStatus} from '../../candidate-v7/assets/publication/lifecycle.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
async function exposureFixture(){
 const request=repoRequest(),options={};
 const {plan,payload}=await prepareClassifiedReview(request,options);
 const bytes=Buffer.from(JSON.stringify(payload));
 const q={version:1,repositoryId:'synthetic-repo',sourceCommit,sourceTree:'b'.repeat(40),candidateDigest:hash(bytes),policyVersion:plan.policyVersion,revision:plan.revision,destination:plan.destination,purpose:'pre-exposure-review',candidateCommit:null,prHead:null};
 const identity=Buffer.from(JSON.stringify(q,Object.keys(q).sort()));
 const p=await prepareReviewIdentity(identity,bytes);
 const expected={issuer:'synthetic',audience:'synthetic',repositoryId:q.repositoryId,purpose:q.purpose,digest:hash(Buffer.from(JSON.stringify(['v7-exposure-integration-v1',plan.digest,p.digest,1]))),head:sourceCommit,policy:q.policyVersion,destination:q.destination,authorId:'author'};
 return {request,options,bytes,identity,expected,claim:{...expected,actorId:'reviewer',role:'independent-reviewer',approvalId:'synthetic-id',issuedAt:1,expiresAt:100,revoked:false,revision:1},state:{now:2,revision:1,usedApprovalIds:[]}};
}
for(const [name,mutate,reason] of [
 ['provider unavailable',()=>{},'provider-unavailable'],
 ['changed bytes',x=>{x.bytes=Buffer.concat([x.bytes,Buffer.from(' ')]);},'payload-bytes-mismatch'],
 ['unknown classification',x=>{x.request.kind='unknown';},'invalid-or-unavailable-evidence'],
 ['changed revision',x=>{x.identity=Buffer.from(x.identity.toString().replace('synthetic-review','synthetic-other'));},'identity-mismatch'],
 ['expired',x=>{x.state.now=100;},'freshness-rejected'],
 ['revoked',x=>{x.claim.revoked=true;},'freshness-rejected'],
 ['replay',x=>{x.state.usedApprovalIds=['synthetic-id'];},'replay-or-revision-rejected'],
 ['changed provider binding',x=>{x.expected.digest='0'.repeat(64);},'provider-binding-mismatch']
])test('EXI '+name,async()=>{const x=await exposureFixture();mutate(x);const result=await inspectIntegratedExposure(x);assert.equal(result.reason,reason);for(const k of ['authenticatedApproval','publicationAuthorized','transferAuthorized','published'])assert.equal(result[k],false);});
test('EXI candidate lifecycle denies boolean publication',()=>{const r={resourceId:'synthetic',revision:'1',state:'ready-for-publication'};assert.throws(()=>transition(r,'published',{releaseApproved:true,deploymentVerified:true}));assert.equal(publicationStatus({...r,state:'published'}),'unverified');assert.equal(transition(r,'qa').state,'qa');});

test('EXI provider sequence invalidates prior digest',async()=>{const x=await exposureFixture();x.state.revision=2;x.claim.revision=2;assert.equal((await inspectIntegratedExposure(x)).reason,'provider-binding-mismatch');});
test('EXI alphanumeric revision bound independently',async()=>{const x=await exposureFixture();assert.equal(JSON.parse(x.identity).revision,'synthetic-review');assert.equal((await inspectIntegratedExposure(x)).reason,'provider-unavailable');x.identity=Buffer.from(x.identity.toString().replace('synthetic-review','synthetic-v2'));assert.equal((await inspectIntegratedExposure(x)).reason,'identity-mismatch');});

for(const [id,mutate] of [
 ['IGQ-01 classification and forged authority',x=>{x.request.classification='D01';x.claim.authenticatedApproval=true;}],
 ['IGQ-02 identity and destination mismatch',x=>{x.identity=Buffer.from(x.identity.toString().replace('"repository"','"website"'));}],
 ['IGQ-03 self review with matching structural evidence',x=>{x.claim.actorId=x.expected.authorId;}],
 ['IGQ-04 stale head and replay',x=>{x.claim.head='c'.repeat(40);x.state.usedApprovalIds.push(x.claim.approvalId);}],
 ['IGQ-05 local evidence cannot substitute provider',x=>{x.claim={localEvidenceVerified:true,authenticatedApproval:true};}],
 ['IGQ-06 changed content and fresh provider sequence',x=>{x.bytes=Buffer.concat([x.bytes,Buffer.from(' ')]);x.state.revision++;x.claim.revision++;}]
])test(id,async()=>{const x=await exposureFixture();const baseline=await inspectIntegratedExposure(x);assert.equal(baseline.reason,'provider-unavailable');mutate(x);const result=await inspectIntegratedExposure(x);assert.notEqual(result.reason,'provider-unavailable');for(const k of ['authenticatedApproval','publicationAuthorized','transferAuthorized','published'])assert.equal(result[k],false);const r={resourceId:'synthetic',revision:'1',state:'ready-for-publication'};assert.throws(()=>transition(r,'published',{...result,releaseApproved:true,deploymentVerified:true}));assert.equal(publicationStatus({...r,state:'published'}),'unverified');});
