import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import catalog from './assets/v7-training/catalog.mjs';
import * as statusModule from './assets/v7-training/print-view.mjs';
const {educationalStatus,statusLabel}=statusModule;
const read=async p=>JSON.parse(await readFile(new URL('./assets/v7-training/'+p,import.meta.url),'utf8'));
const a=await read('activities.json'),r=await read('revision.json');
const lessons=Object.assign({},...await Promise.all(catalog.modules.map(m=>read('content/'+m.id+'.json'))));
test('PES-01 all 192 educational statuses derive from content',()=>{assert.equal(Object.keys(lessons).length,192);assert.equal(Object.values(lessons).filter(l=>educationalStatus(l)==='developed-theory').length,3);});
// PES-02–04 print-only projections retired; educational content remains protected.
test('ULI status labels for all lessons and languages',()=>{for(const l of Object.values(lessons))for(const lang of ['en','ro']){assert.equal(typeof statusLabel(l,lang),'string');assert.ok(statusLabel(l,lang).length);assert.equal(statusLabel(l,lang),statusLabel({...l,personal:'SYNTHETIC-PRIVATE'},lang));}});
test('ULI only educational status and isolated review exports remain',()=>{assert.deepEqual(Object.keys(statusModule).sort(),['educationalStatus','printIsolatedReview','statusLabel']);});
test('ULI preserved bilingual educational resources and identities',()=>{for(const [id,l] of Object.entries(lessons))for(const lang of ['en','ro']){assert.equal(typeof l.body[lang],'string');for(const q of a[id]?.exercises??[]){assert.equal(typeof q.question[lang],'string');assert.equal(typeof q.answer[lang],'string');}for(const q of a[id]?.quiz??[]){assert.ok(q.id);assert.equal(typeof q.options[q.correct][lang],'string');assert.equal(typeof q.feedback[lang],'string');}for(const q of r[id]?.cards??[]){assert.ok(q.id);assert.equal(typeof q.question[lang],'string');assert.equal(typeof q.answer[lang],'string');}for(const t of l.studySections){assert.ok(t.id);assert.equal(typeof t.body[lang],'string');}}});
test('PES-05 status distinguishes summary and unavailable without learner claims',()=>{assert.equal(educationalStatus({studySections:[],body:{en:'Summary',ro:'Rezumat'}}),'reference-summary');assert.equal(educationalStatus({studySections:[],body:{en:'',ro:''}}),'material-unavailable');assert.equal(Object.values(lessons).filter(l=>educationalStatus(l)==='reference-summary').length,189);});
