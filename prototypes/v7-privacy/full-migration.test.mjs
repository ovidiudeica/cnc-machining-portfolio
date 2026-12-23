import test from 'node:test';
import assert from 'node:assert/strict';
import {migrate,restore} from './migration.mjs';
import {backup,recover,scanPublic} from './migration-vault.mjs';
const pw='synthetic-test-only-password';
const title={en:'Synthetic',ro:'Sintetic'};
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const source={sections:[],skillCategories:[],programs:[],glossary:[],exercisePlans:list(50,i=>({id:'EX-'+i,title,status:'planned'})),projectPlans:list(10,i=>({id:'PRJ-'+i,title,status:'planned'})),sourceReview:{},curriculum:{version:'synthetic'},journal:list(6,i=>({body:'PRIVATE-SYNTHETIC-'+i})),projects:[],certificates:[],exercises:[],transferableSkills:list(5,i=>({title:'PRIVATE-SYNTHETIC-'+i})),skillsUpdated:'synthetic',trainingPhase:{status:'synthetic'},modules:list(24,i=>({id:'M-'+i,title,status:'legacy',lessons:list(8,j=>({id:'L-'+i+'-'+j,title,body:title,status:'legacy',...(i===0&&j<3?{assessment:{score:42},recordedAnswers:['PRIVATE-SYNTHETIC'],assessmentAttempts:[],adaptive:{},studySections:[],references:[],revisionQuiz:[],reviewQuestions:[],vocabulary:[],examples:[],objectives:[],exercises:[],illustrations:[],interactiveTools:[],simulations:[],diagram:{},studyVersion:1,contentStandard:1,referenceValidation:{}}:{})}))})),trainingStages:list(4,i=>({id:'S-'+i,title,status:'legacy'})),skills:list(22,i=>({id:'K-'+i,title,category:'synthetic',level:1,status:'legacy',certified:false,evidence:['PRIVATE-SYNTHETIC'],assessmentDate:null})),courses:list(6,i=>({id:'C-'+i,title,status:'legacy'}))};
const original=structuredClone(source);
test('all 19 roots and 192 lessons restore exactly',()=>{const b=migrate(source);assert.equal(Object.keys(source).length,19);assert.equal(b.publicCandidate.modules.flatMap(m=>m.lessons).length,192);assert.deepEqual(restore(b),original);assert.deepEqual(source,original);assert.equal(b.reviewRequired,true);assert.ok(b.privateManifest.legacyEvidence.every(e=>e.verification==='unverified'));assert.ok(!JSON.stringify(b.publicCandidate).includes('PRIVATE-SYNTHETIC'));});
test('encrypted roundtrip and random salt/IV',async()=>{const a=await backup(source,pw),b=await backup(source,pw);assert.deepEqual(await recover(a.encrypted,pw),original);assert.notEqual(a.encrypted,b.encrypted);assert.ok(!a.encrypted.includes('PRIVATE-SYNTHETIC'));assert.deepEqual(source,original);});
test('wrong password and tampering rejected',async()=>{const a=await backup(source,pw);await assert.rejects(recover(a.encrypted,'wrong-synthetic-password'));const e=JSON.parse(a.encrypted);e.ciphertext=(e.ciphertext[0]==='0'?'1':'0')+e.ciphertext.slice(1);await assert.rejects(recover(JSON.stringify(e),pw));});
test('unknown roots and record fields fail closed',async()=>{await assert.rejects(backup({...source,unknown:1},pw));await assert.rejects(backup({...source,skills:[{id:'x',unknown:1}]},pw));});
test('public projection is not a publication sanitizer',()=>{const b=migrate({...source,sections:[{body:'PRIVATE-SYNTHETIC',score:42}]});assert.ok(scanPublic(b.publicCandidate).length);assert.equal(b.reviewRequired,true);assert.equal(b.publicCandidate.exercisePlans[0].status,'planned');});

import {archiveBrowserBackup,restoreBrowserBackup} from './browser-backup.mjs';
import {archiveBrowserExport,recoverBrowserExport} from './browser-archive.mjs';
const browserRaw=JSON.stringify({format:'cnc-study-backup',schema:1,createdAt:'2026-01-01T00:00:00Z',records:[['intro:notes','SYNTHETIC']]},null,2);
test('both archive readers recover historical kind exactly',async()=>{
 const old=await backup({trainingPhase:{kind:'legacy-browser-schema1',raw:browserRaw}},pw);
 assert.equal(await restoreBrowserBackup(old.encrypted,pw),browserRaw);
 assert.equal(await recoverBrowserExport(old.encrypted,pw),browserRaw);
});
test('compatibility writer and canonical writer share verified format',async()=>{
 for(const writer of [archiveBrowserBackup,archiveBrowserExport]){
 const encrypted=await writer(browserRaw,pw);
 assert.equal(await recoverBrowserExport(encrypted,pw),browserRaw);
 assert.equal(await restoreBrowserBackup(encrypted,pw),browserRaw);
 }
});
