import test from 'node:test';
import assert from 'node:assert/strict';
import {createMasteryIdentity,validateMasteryIdentity,readMasteryIdentity,compareMasteryIdentity,projectMasteryTruth} from '../../candidate-v7/assets/data/mastery-identity.mjs';
import {createLearningReview} from '../../candidate-v7/assets/data/public-learning-records.mjs';
const now='2026-01-02T00:00:00.000Z';
const fixture=()=>{
 const criteria=[{resourceId:'synthetic-r',currentVersion:'v2',versions:['v1','v2'].map(id=>({id,criteria:[{id:'a',required:true,evidenceType:'theory'},{id:'b',required:true,evidenceType:'simulation'},{id:'c',required:false,evidenceType:'practical'}]}))}];
 const attempts=[];
 const add=(id,outcomes,origin='chatgpt-reviewed',criterionVersion='v2',at='2026-01-01T00:00:00.000Z')=>attempts.push({id,resourceId:'synthetic-r',criterionVersion,at,outcomes,origin});
 const review=()=>createLearningReview({version:5,records:{version:4,curriculumRevision:'synthetic-c',criteria,attempts},reviews:[],skills:[],evidence:[]},{criteria:['synthetic-r'],attempts:attempts.map(a=>a.id),reviews:[],skills:[],evidence:[]},'synthetic-review');
 return {criteria,attempts,add,review};
};
const project=async f=>{const r=f.review();return (await projectMasteryTruth(await createMasteryIdentity(r,'synthetic-i'),r,now)).resources[0];};
test('MRTF-01 canonical identity and strict serialized validation',async()=>{
 const f=fixture(),r=f.review(),x=await createMasteryIdentity(r,'synthetic-i');
 assert.equal(x.identities.length,2);assert.match(x.identities[0].digest,/^[a-f0-9]{64}$/);
 assert.deepEqual(await readMasteryIdentity(JSON.stringify(x),r),x);
 await assert.rejects(readMasteryIdentity(JSON.stringify(x).replace('"schemaVersion":1','"schemaVersion":1,"schemaVersion":1'),r));
 await assert.rejects(validateMasteryIdentity({...x,authority:true},r));
 await assert.rejects(validateMasteryIdentity({...x,publicationAuthorized:true},r));
 const bad=structuredClone(x);bad.identities.push(bad.identities[0]);await assert.rejects(validateMasteryIdentity(bad,r));
 const unsafe=JSON.parse(JSON.stringify(x).replace('"schemaVersion":1','"schemaVersion":1,"__proto__":{}'));await assert.rejects(validateMasteryIdentity(unsafe,r));
 f.criteria[0].versions.reverse();f.criteria[0].versions[0].criteria.reverse();assert.deepEqual(await createMasteryIdentity(f.review(),'synthetic-i'),x);
});
test('MRTF-02 incompatible identity and explicit missing versions',async()=>{
 const f=fixture(),r=f.review(),x=await createMasteryIdentity(r,'synthetic-i');
 f.criteria[0].versions[0].criteria[0].evidenceType='practical';
 const changed=f.review(),y=await createMasteryIdentity(changed,'synthetic-j');
 await assert.rejects(compareMasteryIdentity(x,r,y,changed));
 f.criteria[0].versions.shift();const next=f.review(),z=await createMasteryIdentity(next,'synthetic-k');
 const report=await compareMasteryIdentity(x,r,z,next);assert.equal(report.missing.length,1);assert.equal(report.unchanged.length,1);assert.equal(report.authenticated,false);
});
test('MRTF-03 truth table and no cross-attempt merging',async()=>{
 const f=fixture();f.add('a',{a:true});f.add('b',{b:true});f.add('c',{a:false,b:false});f.add('d',{a:true,b:false});f.add('e',{a:true,b:true},'self-reported');f.add('f',{a:true,b:true},'legacy-unverified');f.add('g',{a:true,b:true},'chatgpt-reviewed','v1');
 let s=await project(f);assert.equal(s.masteryCandidate,false);assert.deepEqual(s.history.map(a=>a.status),['incomplete','incomplete','not-passed','needs-improvement','criteria-met-unverified','criteria-met-unverified','criteria-met-unverified']);
 f.add('h',{a:true,b:true,c:false});s=await project(f);assert.equal(s.masteryCandidate,true);assert.equal(s.officialMastery,false);assert.equal(s.practicalVerified,false);assert.equal(s.certified,false);
});
test('MRTF-04 120 retries, best/latest/current/overall and order invariance',async()=>{
 const f=fixture();f.add('a000',{a:true,b:true});for(let i=1;i<=120;i++)f.add('a'+String(i).padStart(3,'0'),{a:false,b:true});
 f.add('z1',{a:true});f.add('z2',{a:true,b:true},'chatgpt-reviewed','v1');
 const s=await project(f);assert.equal(s.totalAttempts,123);assert.equal(s.bestResult.id,'a000');assert.equal(s.latestResult.id,'a120');assert.equal(s.latestAttempt.id,'z1');assert.equal(s.latestOverallAttempt.id,'z2');assert.equal(s.masteryCandidate,true);assert.equal(s.historicalResults.length,1);
 f.attempts.reverse();assert.deepEqual(await project(f),s);
});
test('MRTF-05 future, dangling references and immutable inputs',async()=>{
 const f=fixture();f.add('a',{a:true,b:true});const r=f.review(),before=structuredClone(r),x=await createMasteryIdentity(r,'synthetic-i'),xb=structuredClone(x);
 await projectMasteryTruth(x,r,now);assert.deepEqual(r,before);assert.deepEqual(x,xb);
 await assert.rejects(projectMasteryTruth(x,r,'2025-01-01T00:00:00.000Z'));
 const bad=structuredClone(r);bad.records.attempts[0].criterionVersion='missing';await assert.rejects(createMasteryIdentity(bad,'synthetic-i'));
 const no=structuredClone(r);no.records.criteria[0].versions[0].criteria.forEach(c=>c.required=false);await assert.rejects(createMasteryIdentity(no,'synthetic-i'));
});
