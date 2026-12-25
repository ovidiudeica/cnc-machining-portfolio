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
test('UPM-25 strict raw bundle roundtrip and bounds',()=>{
 assert.equal(importSyntheticBundle(text,f.expected),text);
 for(const bad of ['', ' '+text, '['.repeat(10000)+']'.repeat(10000), 'x'.repeat(16*1024*1024+1)])assert.throws(()=>importSyntheticBundle(bad,f.expected));
});
test('UPM-26 exact manifest and artifact binding',async()=>{
 const b=JSON.parse(text),s=JSON.parse(f.snapshot);
 for(const k of ['graph','index','lessons','projection','digest','revision'])assert.throws(()=>importSyntheticBundle(canonical({...b,[k]:'synthetic-wrong'}),f.expected));
 assert.throws(()=>importSyntheticBundle(canonical({...b,snapshot:canonical({...s,digest:'0'.repeat(64)})}),f.expected));
 await createSyntheticGraph(f.snapshot,f.expected,f.raw);
});
test('UPM-27 duplicate escaped keys and unknown fields denied',()=>{
 for(const bad of [text.replace('"scope":','"scope":"synthetic-review-only","scope":'),text.replace('"scope":','"sc\\u006fpe":"synthetic-review-only","scope":'),canonical({...JSON.parse(text),extra:true})])assert.throws(()=>importSyntheticBundle(bad,f.expected));
});
test('UPM-28 roundtrip idempotence',()=>{
 const first=importSyntheticBundle(text,f.expected);assert.equal(importSyntheticBundle(first,f.expected),text);
 assert.equal(exportSyntheticBundle(JSON.parse(first).snapshot,f.expected),first);
});
test('UPM-29 verified predecessor and revision conflict denial',()=>{
 const a=successor(text,'synthetic-next',2),b=successor(a.bundle,'synthetic-final',3);
 assert.deepEqual(importSyntheticBatch(canonical([a,b]),text,f.expected),[a.bundle,b.bundle]);
 for(const bad of [[b],[a,a],[successor(text,'synthetic-next',2,'0'.repeat(64))],[successor(text,'synthetic-renderer-v1',2)],[successor(text,'synthetic-next',3)]])assert.throws(()=>importSyntheticBatch(canonical(bad),text,f.expected));
});
test('UPM-30 private handover and invalid batch fail closed',()=>{
 const a=successor(text,'synthetic-next',2),b=JSON.parse(a.bundle);
 for(const bad of [{...b,privateHandover:'synthetic-private'},{...b,published:true},{...b,transferAuthorized:true},{...b,authenticatedApproval:true},{...b,publicationAuthorized:true}]){
  assert.throws(()=>importSyntheticBundle(canonical(bad),a.expected));
  assert.throws(()=>importSyntheticBatch(canonical([a,{...a,bundle:canonical(bad)}]),text,f.expected));
 }
 assert.throws(()=>importSyntheticBatch(canonical([{...a,privateHandover:'synthetic-private'}]),text,f.expected));
 assert.deepEqual(importSyntheticBatch(canonical([a]),text,f.expected),[a.bundle]);
});
