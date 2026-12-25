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
