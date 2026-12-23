import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../assets/v7-training/catalog.mjs';
import {prepareRelease} from '../assets/publication/release-plan.mjs';
import {rehearse} from './rehearse-release.mjs';
const pair=(en,ro)=>({en,ro});
const stage=catalog.stages[0],mod=catalog.modules.find(m=>m.id===stage.moduleIds[0]),lesson=mod.lessons[0];
const block={id:'b1',title:pair('Synthetic heading','Titlu sintetic'),body:pair('Synthetic educational text','Text didactic sintetic')};
const exercise={id:'e1',question:pair('Synthetic question','Întrebare sintetică'),modelAnswer:pair('Synthetic answer','Răspuns sintetic')};
const fixture={schemaVersion:1,kind:'public-lesson',lessonId:lesson.id,moduleId:mod.id,stageId:stage.id,revision:'synthetic-v1',previousRevision:null,title:lesson.title,sections:{theory:[block],'visual-lab':[block],exercises:[exercise],assessment:[{id:'a1',question:exercise.question,required:true,evidenceType:'theory'}],revision:[exercise],references:[{id:'r1',title:pair('Example reference','Referință exemplu'),url:'https://example.org/'}]},searchTerms:[pair('synthetic','sintetic')],links:[]};
test('synthetic release and rollback',async()=>{const history=[fixture],plan=await prepareRelease(history);const result=await rehearse({history,plan});assert.equal(result.published,false);assert.equal(result.activeRevisions,1);assert.equal(result.rollbackVerified,true);});
test('changed package rejected',async()=>{const history=[fixture],plan=await prepareRelease(history);const changed=structuredClone(history);changed[0].sections.theory[0].body.en='Changed text';await assert.rejects(rehearse({history:changed,plan}));});
test('forged publication status rejected',async()=>{const history=[fixture],plan=await prepareRelease(history);await assert.rejects(rehearse({history,plan:{...plan,published:true}}));});

import {verifyReview} from './review-gate.mjs';
const sourceCommit='a'.repeat(40);
async function reviewFixture(){const history=[fixture],plan=await prepareRelease(history);return {bundle:{history,plan},review:{version:1,sourceCommit,digest:plan.digest,contentReviewed:true,privacyReviewed:true,qaPassed:true}};}
test('review evidence matches exact revision but is not authentication',async()=>{const {bundle,review}=await reviewFixture();const report=await verifyReview(bundle,review,sourceCommit);assert.equal(report.reviewEvidenceMatched,true);assert.equal(report.authenticatedApproval,false);assert.equal(report.published,false);});
test('review cannot transfer to another commit',async()=>{const {bundle,review}=await reviewFixture();await assert.rejects(verifyReview(bundle,review,'b'.repeat(40)));});
test('missing privacy review blocks rehearsal',async()=>{const {bundle,review}=await reviewFixture();await assert.rejects(verifyReview(bundle,{...review,privacyReviewed:false},sourceCommit));});
test('changed digest blocks review',async()=>{const {bundle,review}=await reviewFixture();await assert.rejects(verifyReview(bundle,{...review,digest:'0'.repeat(64)},sourceCommit));});

import {materialize} from './materialize-release.mjs';
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('materialize review snapshot without publication',async()=>{const root=await mkdtemp(join(tmpdir(),'cnc-review-'));try{const {bundle,review}=await reviewFixture();const out=await materialize(bundle,review,sourceCommit,root);const manifest=JSON.parse(await readFile(join(out.destination,'manifest.json'),'utf8'));const lessons=JSON.parse(await readFile(join(out.destination,'lessons.json'),'utf8'));const knowledge=JSON.parse(await readFile(join(out.destination,'knowledge.json'),'utf8'));assert.equal(manifest.published,false);assert.equal(manifest.authenticatedApproval,false);assert.deepEqual(lessons[fixture.lessonId],fixture);assert.equal(knowledge.activeRevisions[0].revision,fixture.revision);await assert.rejects(materialize(bundle,review,sourceCommit,root));assert.deepEqual(await readdir(root),[out.digest]);}finally{await rm(root,{recursive:true,force:true});}});
test('invalid review creates no snapshot',async()=>{const root=await mkdtemp(join(tmpdir(),'cnc-review-'));try{const {bundle,review}=await reviewFixture();await assert.rejects(materialize(bundle,{...review,qaPassed:false},sourceCommit,root));assert.deepEqual(await readdir(root),[]);}finally{await rm(root,{recursive:true,force:true});}});
