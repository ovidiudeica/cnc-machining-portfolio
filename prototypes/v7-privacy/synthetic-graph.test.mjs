import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {boundFixture} from '../../candidate-v7/bound-review-fixture.mjs';
import {createSyntheticGraph} from '../../candidate-v7/assets/v7-search/synthetic-graph.mjs';
import {buildSnapshot} from '../../candidate-v7/tools/unified-snapshot.mjs';
import {syntheticGraphPackage} from '../../candidate-v7/assets/v7-training/synthetic-review-view.mjs';

const f=boundFixture();
const make=()=>createSyntheticGraph(f.snapshot,f.expected,f.raw);
const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
const graphConfig=()=>JSON.parse(syntheticGraphPackage()).graph;
function graphFixture(graph,revision){
 const raw=syntheticGraphPackage(graph,revision);
 const binding={...JSON.parse(f.expected),revision};
 const expected=canonical(binding);
 const token='synthetic-'+createHash('sha256').update(raw).digest('hex');
 const artifacts=canonical(Object.fromEntries(['graph','index','lessons','projection'].map(kind=>[kind,canonical({version:1,kind,binding,data:[token]})])));
 return {raw,expected,snapshot:buildSnapshot(expected,artifacts)};
}

test('UPM-19 same-revision graph binding',async()=>{
 const g=await make();
 assert.equal(g.digest,JSON.parse(f.snapshot).digest);
 await assert.rejects(createSyntheticGraph(f.snapshot+' ',f.expected,f.raw));
 const nextFixture=graphFixture(graphConfig(),'synthetic-graph-v2');
 const next=await createSyntheticGraph(nextFixture.snapshot,nextFixture.expected,nextFixture.raw);
 assert.equal(next.revision,'synthetic-graph-v2');
 assert.notEqual(next.digest,g.digest);
 await assert.rejects(createSyntheticGraph(f.snapshot,f.expected,nextFixture.raw));
});

test('UPM-20 aliases normalize and real cross-topic collisions are rejected',async()=>{
 const g=await make();
 assert.equal(g.topics.length,2);
 assert.equal(g.resolveAlias('machining','en').key,'topic:synthetic-machining-en');
 assert.equal(g.resolveAlias(' CNC   FIXTURE ','en').key,'topic:synthetic-machining-en');
 assert.throws(()=>g.resolveAlias('unknown','en'));
 const collision=graphConfig();
 collision.topics[1].aliases.en.push('  CNC   FIXTURE ');
 const input=graphFixture(collision,'synthetic-graph-collision');
 await assert.rejects(createSyntheticGraph(input.snapshot,input.expected,input.raw),/Alias collision/);
});

test('UPM-21 topic additions, removals and reorder preserve stable identities',async()=>{
 const g=await make();
 const initial=g.topics.map(topic=>topic.key);
 const added=graphConfig();
 added.topics.push({key:'topic:synthetic-turning',title:{en:'Synthetic turning',ro:'Strunjire sintetică'},aliases:{en:['turning'],ro:['strunjire']},anchor:'topic-synthetic-turning'});
 added.edges.push({from:'topic:synthetic-turning',to:'exercise:synthetic-exercise',relation:'supports'});
 const addFixture=graphFixture(added,'synthetic-graph-added');
 const withAdded=await createSyntheticGraph(addFixture.snapshot,addFixture.expected,addFixture.raw);
 assert.deepEqual(withAdded.topics.map(topic=>topic.key),[...initial,'topic:synthetic-turning']);
 const removed=graphConfig();
 removed.topics=removed.topics.filter(topic=>topic.key!=='topic:synthetic-measurement-en');
 removed.edges=removed.edges.filter(edge=>edge.from!=='topic:synthetic-measurement-en'&&edge.to!=='topic:synthetic-measurement-en');
 const removeFixture=graphFixture(removed,'synthetic-graph-removed');
 const withoutTopic=await createSyntheticGraph(removeFixture.snapshot,removeFixture.expected,removeFixture.raw);
 assert.deepEqual(withoutTopic.topics.map(topic=>topic.key),['topic:synthetic-machining-en']);
 const reordered=graphConfig();
 reordered.topics.reverse();
 const reorderFixture=graphFixture(reordered,'synthetic-graph-reordered');
 const reorderedGraph=await createSyntheticGraph(reorderFixture.snapshot,reorderFixture.expected,reorderFixture.raw);
 assert.deepEqual(reorderedGraph.topics.map(topic=>topic.key),[...initial].reverse());
 assert.deepEqual(new Set(reorderedGraph.topics.map(topic=>topic.key)),new Set(initial));
 assert.throws(()=>{g.records.length=0;});
 assert.equal((await make()).records.length,4);
});

test('UPM-22 project links and invalid, dangling, duplicate and self edges are rejected',async()=>{
 const g=await make();
 assert.equal(g.related('topic:synthetic-machining-en',{relation:'links-project'})[0].record.key,'project:synthetic-project-v1');
 const invalidEdges=[
  [{from:'topic:synthetic-machining-en',to:'missing:target',relation:'supports'}],
  [{from:'topic:synthetic-machining-en',to:'topic:synthetic-machining-en',relation:'supports'}],
  [{from:'topic:synthetic-machining-en',to:'exercise:synthetic-exercise',relation:'not-allowed'}],
  [{from:'topic:synthetic-machining-en',to:'exercise:synthetic-exercise',relation:'supports'},{from:'topic:synthetic-machining-en',to:'exercise:synthetic-exercise',relation:'supports'}]
 ];
 for(const edges of invalidEdges){
  const broken=graphConfig();
  broken.edges=edges;
  const input=graphFixture(broken,'synthetic-graph-invalid');
  await assert.rejects(createSyntheticGraph(input.snapshot,input.expected,input.raw));
 }
});

test('UPM-23 bilingual related view and unsupported relation denied',async()=>{
 const g=await make();
 assert.equal(g.resolveAlias('prelucrare','ro').title.ro,'Prelucrare sintetică');
 assert.equal(g.related('topic:synthetic-machining-en',{relation:'links-project',lang:'ro'})[0].record.title,'Proiect sintetic de prelucrare');
 assert.throws(()=>g.related('topic:synthetic-machining-en',{relation:'private'}));
 assert.deepEqual(g.related('private:journal'),[]);
});

test('UPM-24 restricted stale and authority inputs denied',async()=>{
 for(const c of ['D03','D06','D07'])await assert.rejects(makeGraph(c));
 await assert.rejects(createSyntheticGraph(f.snapshot,f.expected,f.raw+' ', 'D01'));
 await assert.rejects(createSyntheticGraph(f.snapshot,f.expected,'x'.repeat(8388609),'D01'));
 const g=await make();
 assert.doesNotMatch(JSON.stringify(g),/modelAnswer|Synthetic answer|Răspuns sintetic|authenticatedApproval|published/);
});

async function makeGraph(classification){return createSyntheticGraph(f.snapshot,f.expected,f.raw,classification);}

test('GTH-01 alias and related results cannot mutate internal records',async()=>{
 const g=await make();const a=g.resolveAlias('machining');a.title.en='changed';a.anchor='changed';
 assert.equal(g.resolveAlias('machining').title.en,'Synthetic machining');
 assert.equal(g.resolveAlias('machining').anchor,'topic-synthetic-machining');
 const r=g.related('exercise:synthetic-exercise');r[0].record.title='changed';
 assert.notEqual(g.related('exercise:synthetic-exercise')[0].record.title,'changed');
});
test('GTH-02 normalized alias limits and invisible characters',async()=>{
 const g=await make();assert.equal(g.resolveAlias('ＣＮＣ FIXTURE').key,'topic:synthetic-machining-en');
 for(const a of ['machining\u200b','x'.repeat(101),'\ud800'])assert.throws(()=>g.resolveAlias(a));
 const c=graphConfig();c.topics[0].aliases.en.push('hidden\u200b');const f=graphFixture(c,'synthetic-invalid-alias');
 await assert.rejects(createSyntheticGraph(f.snapshot,f.expected,f.raw),/Invalid alias/);
});
test('GTH-05 exact binding rejects extra keys and mismatched generation',async()=>{
 const b=JSON.parse(f.expected);b.generation++;await assert.rejects(createSyntheticGraph(f.snapshot,canonical(b),f.raw));
 b['extra']=true;await assert.rejects(createSyntheticGraph(f.snapshot,canonical(b),f.raw));
});

test('RES05 deeply nested raw graph rejected with bounded error',async()=>{
 const raw='{"graph":'+ '['.repeat(10000)+'0'+']'.repeat(10000)+'}';
 await assert.rejects(createSyntheticGraph(f.snapshot,f.expected,raw),/Unsupported synthetic review input/);
});
