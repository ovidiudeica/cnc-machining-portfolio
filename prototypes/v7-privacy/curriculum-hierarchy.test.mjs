import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../../candidate-v7/assets/v7-training/catalog.mjs';
import {curriculumInventory,validateCurriculumHierarchy,readCurriculumHierarchy,aggregateCurriculum} from '../../candidate-v7/assets/data/curriculum-hierarchy.mjs';
import {createLearningReview} from '../../candidate-v7/assets/data/public-learning-records.mjs';
import {createMasteryIdentity} from '../../candidate-v7/assets/data/mastery-identity.mjs';
import {POLICY_VERSION} from '../../candidate-v7/assets/data/classification.mjs';
const now='2026-01-02T00:00:00.000Z';
function fixture(){
 const definitions=[{id:'synthetic-a',kind:'exercise'},{id:'synthetic-b',kind:'assessment'}];
 const nodes=[{id:'s',kind:'stage',definitionId:'STAGE-01',activityCoverage:null},{id:'m',kind:'module',definitionId:'intro',activityCoverage:null},{id:'l',kind:'lesson',definitionId:'intro-intro',activityCoverage:'declared-complete'},...definitions.map((d,i)=>({id:'a'+i,kind:'activity',definitionId:d.id,activityCoverage:null}))];
 const edges=[['s','m'],['m','l'],['l','a0'],['l','a1']].map(([parentId,childId])=>({parentId,childId,requirement:'required'}));
 const x={schemaVersion:1,kind:'curriculum-hierarchy-companion',revision:'synthetic-h',catalogRevision:catalog.sourceRevision,definitionRevision:'synthetic-d',nodes,edges,publicationAuthorized:false};
 const criteria=definitions.map((d,i)=>({resourceId:'r'+i,currentVersion:'v1',versions:[{id:'v1',criteria:[{id:'c',required:true,evidenceType:'theory'}]}]}));
 const attempts=criteria.map((r,i)=>({id:'t'+i,resourceId:r.resourceId,criterionVersion:'v1',at:'2026-01-01T00:00:00.000Z',outcomes:{c:i===0},origin:'chatgpt-reviewed'}));
 const review=()=>createLearningReview({version:5,records:{version:4,curriculumRevision:'synthetic-c',criteria,attempts},reviews:[],skills:[],evidence:[]},{criteria:criteria.map(r=>r.resourceId),attempts:attempts.map(a=>a.id),reviews:[],skills:[],evidence:[]},'synthetic-review');
 const metadata={schemaVersion:1,kind:'learning-metadata-companion',policyVersion:POLICY_VERSION,revision:'synthetic-m',source:{reviewRevision:'synthetic-review',curriculumRevision:'synthetic-c',definitionRevision:'synthetic-d'},activities:definitions.map((d,i)=>({id:'map'+i,resourceId:'r'+i,kind:d.kind,definitionId:d.id,mappingStatus:'declared',origin:'chatgpt-reviewed',verification:'unverified'})),manualReviewRequired:true,publicationAuthorized:false};
 return {x,definitions,attempts,review,metadata};
}
async function run(f){const review=f.review();return aggregateCurriculum(f.x,f.metadata,{review,definitions:f.definitions,definitionRevision:'synthetic-d'},await createMasteryIdentity(review,'synthetic-i'),now);}
const lesson=r=>r.rows.find(x=>x.id==='l');
test('MRTH-01 public definition inventory and strict hierarchy',()=>{
 const f=fixture();assert.deepEqual(curriculumInventory(),{sourceRevision:'5.1',stages:4,modules:24,lessons:192});assert.deepEqual(readCurriculumHierarchy(JSON.stringify(f.x),f.definitions),f.x);
 assert.throws(()=>readCurriculumHierarchy(JSON.stringify(f.x).replace('"schemaVersion":1','"schemaVersion":1,"schemaVersion":1'),f.definitions));
 for(const mutate of [x=>x.nodes.push(x.nodes[0]),x=>x.edges.push(x.edges[0]),x=>x.edges[0].childId='missing',x=>x.edges.push({parentId:'a0',childId:'s',requirement:'required'}),x=>x.edges.pop(),x=>x.nodes[1].definitionId='safety',x=>x.publicationAuthorized=true]){
  const x=structuredClone(f.x);mutate(x);assert.throws(()=>validateCurriculumHierarchy(x,f.definitions));
 }
});
test('MRTH-02 required children, optional and unknown',async()=>{
 const f=fixture();let r=await run(f);assert.equal(lesson(r).status,'not-met');assert.equal(r.selected.candidates,1);assert.equal(r.global.status,'unavailable');
 f.x.edges[3].requirement='optional';r=await run(f);assert.equal(lesson(r).status,'criteria-met-unverified');
 f.x.edges[2].requirement='optional';assert.equal(lesson(await run(f)).status,'unavailable');
 f.x.edges[2].requirement='required';f.x.edges[3].requirement='unknown';assert.equal(lesson(await run(f)).status,'unavailable');
 f.x.edges[3].requirement='required';f.attempts[1].outcomes.c=true;assert.equal(lesson(await run(f)).status,'criteria-met-unverified');
});
test('MRTH-03 missing mapping, coverage and no authority',async()=>{
 const f=fixture();f.metadata.activities.pop();let r=await run(f);assert.equal(lesson(r).status,'unavailable');assert.deepEqual(r.unresolvedResourceIds,['r1']);assert.equal(r.selected.denominator,1);
 f.x.nodes[2].activityCoverage='unresolved';assert.equal(lesson(await run(f)).status,'unavailable');
 assert.equal(r.global.lessonDenominator,null);assert.equal(r.publicationAuthorized,false);for(const a of r.rows)assert.deepEqual([a.officialMastery,a.practicalVerified,a.certified],[false,false,false]);
});
test('MRTH-04 deterministic order and ambiguous mappings rejected',async()=>{
 const f=fixture(),before=structuredClone(f.x),r=await run(f);assert.deepEqual(f.x,before);
 f.x.nodes.reverse();f.x.edges.reverse();assert.deepEqual(await run(f),r);
 f.metadata.activities[1].definitionId='synthetic-a';f.metadata.activities[1].kind='exercise';await assert.rejects(run(f));
});
test('MRTH-05 full structural inventory is not full learning coverage',async()=>{
 const f=fixture();f.x.nodes=[];f.x.edges=[];
 const add=(kind,definitionId,parent)=>{const id=kind+'-'+definitionId;f.x.nodes.push({id,kind,definitionId,activityCoverage:kind==='lesson'?'unresolved':null});if(parent)f.x.edges.push({parentId:parent,childId:id,requirement:'unknown'});return id;};
 for(const s of catalog.stages){const sid=add('stage',s.id);for(const mid of s.moduleIds){const m=add('module',mid,sid);for(const l of catalog.modules.find(x=>x.id===mid).lessons)add('lesson',l.id,m);}}
 const r=await run(f);assert.equal(r.rows.length,220);assert.equal(r.global.status,'unavailable');assert.equal(r.selected.denominator,0);assert.deepEqual(r.unresolvedResourceIds,['r0','r1']);
});

function fullFixture(){
 const f=fixture(),criteria=[];
 f.x.nodes=[];f.x.edges=[];f.definitions.length=0;f.attempts.length=0;f.metadata.activities=[];
 const add=(kind,definitionId,parent)=>{const id=kind+'-'+definitionId;f.x.nodes.push({id,kind,definitionId,activityCoverage:kind==='lesson'?'declared-complete':null});if(parent)f.x.edges.push({parentId:parent,childId:id,requirement:'required'});return id;};
 for(const s of catalog.stages){const sid=add('stage',s.id);for(const mid of s.moduleIds){const m=add('module',mid,sid);for(const l of catalog.modules.find(x=>x.id===mid).lessons){
  const lid=add('lesson',l.id,m),i=criteria.length,d='synthetic-full-'+i,r='synthetic-r-'+i;
  add('activity',d,lid);f.definitions.push({id:d,kind:'exercise'});
  criteria.push({resourceId:r,currentVersion:'v1',versions:[{id:'v1',criteria:[{id:'c',required:true,evidenceType:'theory'}]}]});
  f.attempts.push({id:'synthetic-t-'+i,resourceId:r,criterionVersion:'v1',at:'2026-01-01T00:00:00.000Z',outcomes:{c:true},origin:'chatgpt-reviewed'});
  f.metadata.activities.push({id:'synthetic-map-'+i,resourceId:r,kind:'exercise',definitionId:d,mappingStatus:'declared',origin:'chatgpt-reviewed',verification:'unverified'});
 }}}
 f.review=()=>createLearningReview({version:5,records:{version:4,curriculumRevision:'synthetic-c',criteria,attempts:f.attempts},reviews:[],skills:[],evidence:[]},{criteria:criteria.map(r=>r.resourceId),attempts:f.attempts.map(a=>a.id),reviews:[],skills:[],evidence:[]},'synthetic-review');
 return f;
}
test('MRTH-06 positive complete synthetic coverage',async()=>{
 const f=fullFixture(),r=await run(f);
 assert.equal(r.rows.length,412);assert.deepEqual(r.global,{status:'declared-coverage-unverified',lessonDenominator:192,candidateLessons:192});assert.equal(r.selected.denominator,192);assert.equal(r.authenticated,false);
});
test('MRTH-07 missing required mapping blocks global coverage',async()=>{
 const f=fullFixture();f.metadata.activities.pop();const r=await run(f);
 assert.equal(r.global.status,'unavailable');assert.equal(r.global.lessonDenominator,null);assert.equal(r.rows.find(x=>x.definitionId==='synthetic-full-191').status,'unavailable');
});
test('MRTH-08 absent or incomplete current attempt is unavailable',async()=>{
 const f=fixture();f.attempts.pop();assert.equal(lesson(await run(f)).status,'unavailable');
 f.attempts[0].outcomes={};assert.equal(lesson(await run(f)).status,'unavailable');
 const g=fullFixture();g.attempts.pop();assert.equal((await run(g)).global.status,'unavailable');
});
test('MRTH-09 all required candidates remain unverified',async()=>{
 const f=fullFixture(),r=await run(f);
 for(const a of r.rows){assert.equal(a.status,'criteria-met-unverified');assert.deepEqual([a.officialMastery,a.practicalVerified,a.certified],[false,false,false]);}
 assert.equal(r.publicationAuthorized,false);
});
test('MRTH-10 failed required activity propagates without averaging',async()=>{
 const f=fullFixture();f.attempts[0].outcomes.c=false;const r=await run(f);
 assert.equal(r.global.candidateLessons,191);assert.equal(r.global.lessonDenominator,192);
 for(const kind of ['activity','lesson','module','stage'])assert.equal(r.rows.filter(a=>a.kind===kind&&a.status==='not-met').length,1);
});
