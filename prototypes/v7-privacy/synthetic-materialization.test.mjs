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

import {createUnifiedReview} from '../../candidate-v7/assets/v7-training/unified-review.mjs';
import {createHash} from 'node:crypto';
test('UPM-43 integrated Node bundle to bilingual review',async()=>{const b=JSON.parse(importSyntheticBundle(text,f.expected)),u=await createUnifiedReview(b.snapshot,f.expected,f.raw);for(const lang of ['en','ro']){const l=u.lesson(lang);assert.equal(l.lang,lang);assert.equal(l.digest,u.digest);assert.equal(l.revision,u.revision);assert.equal(u.index.records()[0].title[lang],l.sections.exercises[0].question);assert.equal(u.graph.records.find(r=>r.type==='exercise').title[lang],l.sections.exercises[0].question);}});
test('UPM-45 exact artifact hashes and revision',async()=>{const u=await createUnifiedReview(f.snapshot,f.expected,f.raw),s=JSON.parse(f.snapshot);assert.equal(u.revision,s.manifest.binding.revision);for(const [k,v] of Object.entries(s.artifacts)){assert.equal(u.files()[k].sha256,createHash('sha256').update(v).digest('hex'));assert.equal(u.files()[k].bytes,Buffer.byteLength(v));}await assert.rejects(createUnifiedReview(f.snapshot+' ',f.expected,f.raw));});
test('UPM-46 restricted classifications denied across integrated outputs',async()=>{for(const label of ['D03','D06','D07'])await assert.rejects(createUnifiedReview(f.snapshot,f.expected,f.raw,label));const u=await createUnifiedReview(f.snapshot,f.expected,f.raw);assert.doesNotMatch(JSON.stringify([u.lesson('en'),u.lesson('ro'),u.index.records(),u.graph.records]),/D03|D06|D07/);});
test('UPM-47 no authority promotion',async()=>{const u=await createUnifiedReview(f.snapshot,f.expected,f.raw);for(const v of [u.lesson('en'),u.lesson('ro'),JSON.parse(f.snapshot).manifest,JSON.parse(text)])for(const k of ['authenticatedApproval','publicationAuthorized','transferAuthorized','published'])assert.equal(v[k],false);});

import {createSyntheticRollback} from '../../candidate-v7/tools/synthetic-rollback.mjs';
import {syntheticGraphPackage} from '../../candidate-v7/assets/v7-training/synthetic-review-view.mjs';
test('UPM-EQA01 CAS rollback restores renderable payload with exact new binding',async()=>{
 const c=createSyntheticRollback(text,f.expected),first=c.snapshot(),raw=syntheticGraphPackage(undefined,'synthetic-next-render'),b={...JSON.parse(f.expected),revision:'synthetic-next-render',generation:2,baseDigest:first.token.digest},expected=canonical(b),token='synthetic-'+createHash('sha256').update(raw).digest('hex'),artifacts=canonical(Object.fromEntries(['graph','index','lessons','projection'].map(kind=>[kind,canonical({version:1,kind,binding:b,data:[token]})]))),bundle=exportSyntheticBundle(buildSnapshot(expected,artifacts),expected);
 const next=c.activate(bundle,expected,first.token),active=await createUnifiedReview(JSON.parse(next.active).snapshot,next.expected,raw);
 assert.equal(active.digest,next.token.digest);c.setEligibility(first.token.digest,true);
 const restored=c.rollback(first.token.digest,'synthetic-restored-render',next.token),s=JSON.parse(restored.active).snapshot;
 await assert.rejects(createUnifiedReview(s,restored.expected,f.raw));
 const u=await createUnifiedReview(s,restored.expected,f.raw,'D01',first.token.revision);
 assert.equal(u.digest,restored.token.digest);assert.equal(u.revision,restored.token.revision);
 for(const lang of ['en','ro']){assert.equal(u.lesson(lang).revision,u.revision);assert.deepEqual(u.lesson(lang).sections,(await createUnifiedReview(f.snapshot,f.expected,f.raw)).lesson(lang).sections);}
 for(const k of ['graph','index','lessons','projection'])assert.deepEqual(JSON.parse(JSON.parse(s).artifacts[k]).data,JSON.parse(JSON.parse(f.snapshot).artifacts[k]).data);
 await assert.rejects(createUnifiedReview(s,restored.expected,raw,'D01',first.token.revision));
});
test('UPM-EQA02 fixed fixture boundary denies arbitrary graph text',async()=>{
 const raw=syntheticGraphPackage();const obj=JSON.parse(raw);obj.graph.topics[0].title.en='synthetic-D03-marker';const changed=JSON.stringify(obj),b=JSON.parse(f.expected),token='synthetic-'+createHash('sha256').update(changed).digest('hex'),artifacts=canonical(Object.fromEntries(['graph','index','lessons','projection'].map(kind=>[kind,canonical({version:1,kind,binding:b,data:[token]})])));
 await assert.rejects(createUnifiedReview(buildSnapshot(f.expected,artifacts),f.expected,changed));
});

test('UPM-EQA04 restored mapping rejects early generation and wrong source',async()=>{
 const n=successor(text,'synthetic-fake-restore',2);
 await assert.rejects(createUnifiedReview(JSON.parse(n.bundle).snapshot,n.expected,f.raw,'D01','synthetic-renderer-v1'));
 await assert.rejects(createUnifiedReview(f.snapshot,f.expected,f.raw,'D01','synthetic-wrong'));
});
