import test from 'node:test';
import assert from 'node:assert/strict';
import {boundFixture} from '../../candidate-v7/bound-review-fixture.mjs';
import {buildSnapshot} from '../../candidate-v7/tools/unified-snapshot.mjs';
import {createSyntheticGraph} from '../../candidate-v7/assets/v7-search/synthetic-graph.mjs';
import {exportSyntheticBundle,importSyntheticBundle,importSyntheticBatch} from '../../candidate-v7/tools/synthetic-bundle.mjs';
const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
const f=boundFixture(),text=exportSyntheticBundle(f.snapshot,f.expected);
function successor(previous,revision,generation,baseDigest){
 const s=JSON.parse(JSON.parse(previous).snapshot),binding={...s.manifest.binding,revision,generation,baseDigest:baseDigest??s.digest};
 const expected=canonical(binding),artifacts=canonical(Object.fromEntries(Object.entries(s.artifacts).map(([k,v])=>[k,canonical({...JSON.parse(v),binding})])));
 return {expected,bundle:exportSyntheticBundle(buildSnapshot(expected,artifacts),expected)};
}
import {createSyntheticCAS} from '../../candidate-v7/tools/synthetic-cas.mjs';
const setup=()=>createSyntheticCAS(text,f.expected);
const next=successor(text,'synthetic-cas-next',2);
const prepare=c=>c.prepare(next.bundle,next.expected,c.snapshot().token);
test('UPM-31 two writers same generation',async()=>{
 const c=setup(),base=c.snapshot().token,a=prepare(c),b=c.prepare(successor(text,'synthetic-other',2).bundle,successor(text,'synthetic-other',2).expected,base);
 const r=await Promise.allSettled([a,b].map(t=>Promise.resolve().then(()=>c.activate(t))));
 assert.deepEqual(r.map(x=>x.status),['fulfilled','rejected']);assert.equal(c.snapshot().active,next.bundle);
});
test('UPM-32 stale token and replay denied',()=>{
 const c=setup(),base=c.snapshot().token,t=prepare(c);c.activate(t);
 assert.throws(()=>c.activate(t));assert.throws(()=>c.prepare(next.bundle,next.expected,base));assert.throws(()=>c.prepare(next.bundle,next.expected,{...c.snapshot().token}));
});
test('UPM-33 interrupted staging preserves state',()=>{
 const c=setup(),before=c.snapshot();assert.throws(()=>c.activate(prepare(c),'interrupt'));assert.equal(c.snapshot(),before);assert.equal(c.activate(prepare(c)).active,next.bundle);
});
test('UPM-34 corrupt bytes rejected',()=>{
 const c=setup(),before=c.snapshot();assert.throws(()=>c.activate(prepare(c),'corrupt'));assert.equal(c.snapshot(),before);assert.throws(()=>c.prepare(next.bundle.slice(0,-1),next.expected,before.token));
});
test('UPM-35 cleanup fault before swap preserves state',()=>{
 const c=setup(),before=c.snapshot(),t=prepare(c);assert.throws(()=>c.activate(t,'cleanup'));assert.equal(c.snapshot(),before);assert.throws(()=>c.activate(t));assert.equal(c.activate(prepare(c)).active,next.bundle);
});
test('UPM-36 reader sees only complete verified sets',()=>{
 const c=setup(),before=c.snapshot(),t=prepare(c);assert.equal(c.snapshot(),before);const after=c.activate(t);for(const s of [before,after]){assert.equal(importSyntheticBundle(s.active,s.expected),s.active);assert.ok(Object.isFrozen(s));assert.ok(Object.isFrozen(s.token));}assert.equal(after.token.generation,2);assert.equal(c.snapshot(),after);
});

import {createSyntheticRollback} from '../../candidate-v7/tools/synthetic-rollback.mjs';
function rollbackSetup(){const c=createSyntheticRollback(text,f.expected),first=c.snapshot();c.activate(next.bundle,next.expected,first.token);return {c,first};}
test('UPM-37 current synthetic eligibility required',()=>{const {c,first}=rollbackSetup();const before=c.snapshot();assert.throws(()=>c.rollback(first.token.digest,'synthetic-restore',before.token));c.setEligibility(first.token.digest,true);assert.equal(c.rollback(first.token.digest,'synthetic-restore',before.token).token.generation,3);});
test('UPM-38 revoked or ineligible snapshot denied',()=>{const {c,first}=rollbackSetup(),d=first.token.digest,b=c.snapshot();c.setEligibility(d,true);c.setEligibility(d,false);assert.throws(()=>c.rollback(d,'synthetic-restore',b.token));c.setEligibility(d,true);c.revoke(d);assert.throws(()=>c.setEligibility(d,true));assert.throws(()=>c.rollback(d,'synthetic-restore',b.token));assert.equal(c.snapshot(),b);});
test('UPM-39 unknown snapshot denied',()=>{const {c}=rollbackSetup(),b=c.snapshot();assert.throws(()=>c.setEligibility('0'.repeat(64),true));assert.throws(()=>c.rollback('0'.repeat(64),'synthetic-restore',b.token));assert.equal(c.snapshot(),b);});
test('UPM-40 exact restored payloads',()=>{const {c,first}=rollbackSetup();c.setEligibility(first.token.digest,true);const r=c.rollback(first.token.digest,'synthetic-restore',c.snapshot().token);const a=JSON.parse(JSON.parse(first.active).snapshot),b=JSON.parse(JSON.parse(r.active).snapshot);for(const k of ['graph','index','lessons','projection'])assert.deepEqual(JSON.parse(a.artifacts[k]).data,JSON.parse(b.artifacts[k]).data);assert.equal(importSyntheticBundle(r.active,r.expected),r.active);});
test('UPM-41 monotonic generation and new digest',()=>{const {c,first}=rollbackSetup(),b=c.snapshot();c.setEligibility(first.token.digest,true);const r=c.rollback(first.token.digest,'synthetic-restore',b.token);assert.equal(r.token.generation,b.token.generation+1);assert.notEqual(r.token.digest,first.token.digest);assert.equal(JSON.parse(r.expected).baseDigest,b.token.digest);assert.throws(()=>c.rollback(first.token.digest,'synthetic-restore',r.token));});
test('UPM-42 failure preserves active identity',()=>{const {c,first}=rollbackSetup(),b=c.snapshot();c.setEligibility(first.token.digest,true);for(const fault of ['interrupt','corrupt','cleanup','unknown']){assert.throws(()=>c.rollback(first.token.digest,'synthetic-restore',b.token,fault));assert.equal(c.snapshot(),b);}assert.throws(()=>c.rollback(first.token.digest,'synthetic-restore',first.token));assert.equal(c.snapshot(),b);});

function distinctSuccessor(previous,revision,generation){
 const s=JSON.parse(JSON.parse(previous).snapshot),binding={...s.manifest.binding,revision,generation,baseDigest:s.digest};
 const expected=canonical(binding),artifacts=canonical(Object.fromEntries(Object.entries(s.artifacts).map(([k,v])=>[k,canonical({...JSON.parse(v),binding,data:['synthetic-changed-'+k]})])));
 return {expected,bundle:exportSyntheticBundle(buildSnapshot(expected,artifacts),expected)};
}
test('RBQA01 restores distinct payloads',()=>{const c=createSyntheticRollback(text,f.expected),first=c.snapshot(),n=distinctSuccessor(text,'synthetic-changed',2);const active=c.activate(n.bundle,n.expected,first.token);c.setEligibility(first.token.digest,true);const r=c.rollback(first.token.digest,'synthetic-restored',active.token);for(const k of ['graph','index','lessons','projection']){const data=s=>JSON.parse(JSON.parse(s.active)[k]).data;assert.notDeepEqual(data(active),data(first));assert.deepEqual(data(r),data(first));}});
test('RBQA02 current eligibility changes deny and allow',()=>{const {c,first}=rollbackSetup(),b=c.snapshot(),d=first.token.digest;c.setEligibility(d,true);c.setEligibility(d,false);assert.throws(()=>c.rollback(d,'synthetic-restore',b.token));assert.equal(c.snapshot(),b);c.setEligibility(d,true);assert.equal(c.rollback(d,'synthetic-restore',b.token).token.generation,3);});
test('RBQA03 failed activation never registers candidate',()=>{const c=createSyntheticRollback(text,f.expected),b=c.snapshot(),d=JSON.parse(next.bundle).digest;assert.throws(()=>c.activate(next.bundle,next.expected,b.token,'cleanup'));assert.throws(()=>c.setEligibility(d,true));assert.equal(c.snapshot(),b);assert.equal(c.activate(next.bundle,next.expected,b.token).token.digest,d);});
test('RBQA04 repeated rollback generations',()=>{const {c,first}=rollbackSetup(),second=c.snapshot();c.setEligibility(first.token.digest,true);c.setEligibility(second.token.digest,true);const third=c.rollback(first.token.digest,'synthetic-third',second.token),fourth=c.rollback(second.token.digest,'synthetic-fourth',third.token);assert.deepEqual([third.token.generation,fourth.token.generation],[3,4]);assert.equal(JSON.parse(fourth.expected).baseDigest,third.token.digest);});
test('RBQA05 authority flags remain false',()=>{const {c,first}=rollbackSetup();c.setEligibility(first.token.digest,true);const r=c.rollback(first.token.digest,'synthetic-restore',c.snapshot().token),b=JSON.parse(r.active),m=JSON.parse(b.snapshot).manifest;for(const k of ['authenticatedApproval','publicationAuthorized','transferAuthorized','published']){assert.equal(b[k],false);assert.equal(m[k],false);}});
test('RBQA06 bounded registry fails closed',()=>{assert.throws(()=>createSyntheticRollback(text,f.expected,65));const c=createSyntheticRollback(text,f.expected,2),first=c.snapshot(),b=c.activate(next.bundle,next.expected,first.token);c.setEligibility(first.token.digest,true);assert.throws(()=>c.rollback(first.token.digest,'synthetic-restore',b.token),/capacity/);assert.equal(c.snapshot(),b);});
