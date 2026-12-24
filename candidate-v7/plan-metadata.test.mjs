import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {validatePlanMetadata,planMetadata} from './assets/v7-training/plan-metadata.mjs';
const load=path=>readFile(new URL(path,import.meta.url));
const raw=await load('./assets/v7-training/plans.json'),plans=JSON.parse(raw);
const audit=await load('../V7_CONTENT_PRESERVATION_SIGNOFF.md');
const manifest=JSON.parse(await load('./assets/v7-training/plan-metadata-gaps.json'));
const blobHash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const clone=structuredClone;
test('EPM-01 all 60 original plan definitions and model solutions byte-identical',()=>{
 assert.equal(blobHash(raw),manifest.source.plansBlob);assert.equal(blobHash(raw),'7949858a8b0d7d91e2db0c6260e52374c84b0a7f');
 assert.equal(plans.exercises.length,50);assert.equal(plans.projects.length,10);assert.equal(plans.exercises.filter(p=>!Object.hasOwn(p,'body')).length,6);assert.ok(plans.exercises.every(p=>p.solution.en&&p.solution.ro));
});
test('EPM-02 exact canonical historical gap inventory and source identity',()=>{
 assert.equal(blobHash(audit),manifest.source.auditBlob);
 assert.deepEqual(manifest.gaps,JSON.parse(audit.toString().split("Canonical comparison (recursive sorted keys) supersedes order-sensitive changed counts above: ")[1].trim().replace(/\.$/,'')));
 const m=validatePlanMetadata(plans,manifest);assert.equal(m.size,55);
 assert.equal([...m.values()].reduce((s,v)=>s+v.size,0),136);
 assert.deepEqual([...m.get('EX-004')],['links']);assert.deepEqual([...m.get('EX-005')],['difficulty','links']);assert.deepEqual([...m.get('EX-050')],['category','difficulty','links']);assert.deepEqual([...m.get('PRJ-010')],['links']);
});
test('EPM-03 per-plan EN/RO projection distinguishes gap, not documented and preserved',()=>{
 const m=validatePlanMetadata(plans,manifest),before=clone(plans);
 for(const lang of ['en','ro']){const rows=Object.entries(plans).flatMap(([kind,list])=>list.flatMap(p=>planMetadata(kind,p,m,lang)));
 assert.equal(rows.filter(x=>x.status==='historical-gap').length,136);assert.equal(rows.filter(x=>x.status==='not-documented').length,24);assert.equal(rows.filter(x=>x.status==='preserved').length,10);
 assert.ok(rows.filter(x=>x.status!=='preserved').every(x=>x.value===null));assert.deepEqual(rows.filter(x=>x.status==='preserved').map(x=>x.value),plans.projects.map(x=>x.difficulty[lang]));}
 assert.deepEqual(plans,before);
});
test('EPM-04 invalid provenance, unknown keys, duplicate records, missing fields rejected',()=>{
 for(const mutate of [m=>m.source.auditBlob='synthetic',m=>m.schemaVersion=2,m=>m.approval=true,m=>m.gaps.exercises.push(m.gaps.exercises[0]),m=>m.gaps.exercises.pop(),m=>m.gaps.exercises[0].fields=['links','links'],m=>m.gaps.exercises[0].value='SYNTHETIC',m=>m.gaps.projects[0].fields=['category'],m=>m.gaps.projects[0].id='PRJ-999']){
 const m=clone(manifest);mutate(m);assert.throws(()=>validatePlanMetadata(plans,m));}
});
test('EPM-05 fabricated metadata, altered IDs and conflicting fields rejected',()=>{
 for(const mutate of [p=>p.exercises[0].category={en:'SYNTHETIC',ro:'SINTETIC'},p=>p.exercises[3].links=[{url:'https://example.invalid'}],p=>p.projects[2].links=[],p=>p.exercises[0].id='EX-999',p=>delete p.projects[0].difficulty.en]){
 const p=clone(plans);mutate(p);assert.throws(()=>validatePlanMetadata(p,manifest));}
});
