import {test} from 'node:test';import assert from 'node:assert/strict';import catalog from './catalog.mjs';import {indexCurriculum,trainingContext,trainingHref} from './curriculum.mjs';
const i=indexCurriculum(catalog);
test('original curriculum counts',()=>{assert.deepEqual([i.stages.size,i.modules.size,i.lessons.size],[4,24,192]);assert.deepEqual(catalog.stages.map(s=>s.moduleIds.reduce((n,id)=>n+i.modules.get(id).lessons.length,0)),[96,42,24,30])});
test('all lesson routes resolve',()=>{for(const s of catalog.stages)for(const id of s.moduleIds)for(const l of i.modules.get(id).lessons){const p=new URLSearchParams(trainingHref('ro',s.id,id,l.id));assert.equal(trainingContext(i,p).lesson.id,l.id)}});
test('cross stage module rejected',()=>assert.equal(trainingContext(i,new URLSearchParams('stage=STAGE-02&module=intro')).invalid,true));
test('cross module lesson rejected',()=>assert.equal(trainingContext(i,new URLSearchParams('stage=STAGE-01&module=intro&lesson=safety-intro')).invalid,true));
test('private fields rejected',()=>{const c=structuredClone(catalog);c.modules[0].lessons[0].score=100;assert.throws(()=>indexCurriculum(c))});
test('duplicate assignment rejected',()=>{const c=structuredClone(catalog);c.stages[1].moduleIds.push(c.stages[0].moduleIds[0]);assert.throws(()=>indexCurriculum(c))});
test('duplicate lesson rejected',()=>{const c=structuredClone(catalog);c.modules[0].lessons.push(c.modules[0].lessons[0]);assert.throws(()=>indexCurriculum(c))});
