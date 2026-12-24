import test from 'node:test';
import assert from 'node:assert/strict';
import {createLearningReview} from '../../candidate-v7/assets/data/public-learning-records.mjs';
import {createMasteryIdentity} from '../../candidate-v7/assets/data/mastery-identity.mjs';
import {validateEvidenceProvenance,readEvidenceProvenance,projectEvidenceProvenance} from '../../candidate-v7/assets/data/evidence-provenance.mjs';
import {POLICY_VERSION} from '../../candidate-v7/assets/data/classification.mjs';
async function fixture(){
 const criteria=[{resourceId:'r',currentVersion:'v2',versions:['v1','v2'].map(id=>({id,criteria:['theory','simulation','practical'].map(id=>({id,required:true,evidenceType:id}))}))}];
 const attempts=['v1','v2'].map(v=>({id:'a-'+v,resourceId:'r',criterionVersion:v,at:'2026-01-01T00:00:00.000Z',outcomes:{theory:true,simulation:true,practical:false},origin:'chatgpt-reviewed'}));
 const skills=[{id:'s',resources:['r']},{id:'other',resources:[]}],evidence=['simulation','practical','certificate'].map(kind=>({id:'e-'+kind,skillId:'s',kind,reference:'synthetic-reference-'+kind,aiAssisted:true}));
 const review=createLearningReview({version:5,records:{version:4,curriculumRevision:'c',criteria,attempts},reviews:[],skills,evidence},{criteria:['r'],attempts:attempts.map(a=>a.id),reviews:[],skills:skills.map(s=>s.id),evidence:evidence.map(e=>e.id)},'review');
 const identity=await createMasteryIdentity(review,'identity');
 const entries=['theory','simulation','practical','certification'].map(type=>({id:'p-'+type,skillId:'s',resourceId:'r',versionId:'v2',criterionId:type==='certification'?'theory':type,definitionDigest:identity.identities.find(i=>i.versionId==='v2').digest,attemptId:'a-v2',evidenceId:type==='theory'?null:'e-'+(type==='certification'?'certificate':type),type,origin:'chatgpt-reviewed',verification:'unverified'}));
 const x={schemaVersion:1,kind:'evidence-provenance-companion',policyVersion:POLICY_VERSION,revision:'p',source:{reviewRevision:'review',curriculumRevision:'c',identityRevision:'identity'},entries,authority:null,publicationAuthorized:false};
 return {x,review,identity};
}
const run=f=>projectEvidenceProvenance(f.x,f.review,f.identity);
test('MRTE-01 strict versioned provenance round trip',async()=>{const f=await fixture();assert.deepEqual(await readEvidenceProvenance(JSON.stringify(f.x),f.review,f.identity),f.x);await assert.rejects(readEvidenceProvenance(JSON.stringify(f.x).replace('"schemaVersion":1','"schemaVersion":1,"schemaVersion":1'),f.review,f.identity));});
test('MRTE-02 incompatible references and digest rejected',async()=>{for(const [k,v] of Object.entries({skillId:'other',resourceId:'missing',versionId:'v1',criterionId:'missing',definitionDigest:'bad',attemptId:'a-v1',origin:'self-reported',evidenceId:'e-practical'})){const f=await fixture();f.x.entries[0][k]=v;await assert.rejects(run(f));}});
test('MRTE-03 distinct evidence types and no practical proof',async()=>{const f=await fixture(),r=await run(f);assert.equal(r.entries.length,4);assert.equal(r.entries.find(e=>e.type==='practical').outcome,false);assert.equal(r.entries.find(e=>e.type==='practical').aiAssisted,true);for(const e of r.entries)assert.deepEqual([e.officialMastery,e.practicalVerified,e.certified],[false,false,false]);assert.equal(r.historicalSkillRegistry,'unavailable');});
test('MRTE-04 duplicate and incompatible evidence references',async()=>{const f=await fixture();f.x.entries.push({...f.x.entries[1],id:'duplicate'});await assert.rejects(run(f));f.x.entries.pop();f.x.entries[3].evidenceId=null;await assert.rejects(run(f));});
test('MRTE-05 authority fails closed',async()=>{for(const authority of [undefined,true,{}, {authenticated:true},{authenticated:false},{revision:'stale'}]){const f=await fixture();if(authority===undefined)delete f.x.authority;else f.x.authority=authority;await assert.rejects(run(f));}const f=await fixture(),r=await run(f);assert.equal(r.authenticated,false);assert.equal(r.publicationAuthorized,false);});
test('MRTE-06 historical version and unmapped evidence conserved',async()=>{const f=await fixture();f.x.entries=f.x.entries.slice(0,1);Object.assign(f.x.entries[0],{versionId:'v1',attemptId:'a-v1',definitionDigest:f.identity.identities.find(i=>i.versionId==='v1').digest});const before=structuredClone(f),r=await run(f);assert.equal(r.entries[0].currentVersion,false);assert.deepEqual(r.unmappedEvidenceIds,['e-certificate','e-practical','e-simulation']);assert.deepEqual(f,before);assert.equal(JSON.stringify(r).includes('synthetic-reference'),false);});
