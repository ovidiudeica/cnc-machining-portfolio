import {test} from 'node:test';import assert from 'node:assert/strict';import {calculate,formulas} from './formulas.mjs';import catalog from '../v7-training/catalog.mjs';
test('diameter',()=>assert.equal(calculate('diameter',[12]),24));
test('signed radial change',()=>{assert.equal(calculate('radial-change',[54,42]),-6);assert.equal(calculate('radial-change',[24,38]),7);});
test('spindle speed source example',()=>assert.equal(Math.round(calculate('spindle-speed',[100,20])),1592));
test('milling feed source example',()=>assert.equal(Math.round(calculate('milling-feed',[.05,4,1592])),318));
test('invalid inputs rejected',()=>{for(const v of [0,-1,NaN,Infinity,'20'])assert.throws(()=>calculate('spindle-speed',[100,v]));assert.throws(()=>calculate('milling-feed',[.05,2.5,1592]));assert.throws(()=>calculate('unknown',[]));});
test('source lesson routes exist',()=>{for(const f of formulas){assert.ok(catalog.stages.find(s=>s.id===f.stage).moduleIds.includes(f.module));assert.ok(catalog.modules.find(m=>m.id===f.module).lessons.some(l=>l.id===f.lesson));}});
