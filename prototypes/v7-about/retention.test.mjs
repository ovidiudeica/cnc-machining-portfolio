import {test} from 'node:test';import assert from 'node:assert/strict';import {demoReview,demoJournal,revisionPlan,journalTimeline} from './retention.mjs';
test('due reviews ordered by date',()=>{const r=demoReview();assert.deepEqual(r.map(x=>x.status),['due','due','scheduled']);assert.equal(r[0].due,'2026-01-04T00:00:00.000Z')});
test('partial recall schedules one day',()=>{const r=demoReview().find(x=>x.id==='demo-2');assert.equal(r.interval,1);assert.equal(r.retention,'needs-review')});
test('successful recall extends interval without mastery mutation',()=>{const r=demoReview().find(x=>x.id==='demo-3');assert.equal(r.interval,7);assert.equal(r.retention,'recalled');assert.equal(Object.hasOwn(r,'mastery'),false)});
test('invalid review rejected',()=>assert.throws(()=>revisionPlan([{id:'x',reviewedAt:'2026-01-01',correct:3,required:2,streak:0}],'2026-01-06')));
test('duplicate review rejected',()=>{const r=demoReview()[0];assert.throws(()=>revisionPlan([r,r],'2026-01-06'))});
test('journal newest first',()=>assert.deepEqual(demoJournal().map(x=>x.kind),['revision','assessment','study']));
test('invalid journal kind rejected',()=>assert.throws(()=>journalTimeline([{id:'x',at:'2026-01-01',kind:'unknown'}])));
