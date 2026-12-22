import {test} from 'node:test';import assert from 'node:assert/strict';import {tolerance,thermal} from './metrology.mjs';
test('source tolerance example',()=>{const a=tolerance(50,.05,50.04,.02);assert.equal(a.lower,49.95);assert.equal(a.upper,50.05);assert.equal(a.width,.1);assert.equal(a.reading,'inside');assert.equal(a.interval,'overlap');});
test('inside and outside intervals',()=>{assert.equal(tolerance(50,.05,50,.01).interval,'inside');assert.equal(tolerance(50,.05,50.1,.01).interval,'outside');});
test('boundary inclusive',()=>assert.equal(tolerance(50,.05,50.05,0).interval,'inside'));
test('invalid inputs',()=>{for(const v of [[0,1,1,0],[50,-1,50,0],[50,1,50,-1],[50,1,NaN,0]])assert.throws(()=>tolerance(...v));assert.throws(()=>thermal(12,0,5));});
test('thermal example and contraction',()=>{assert.ok(Math.abs(thermal(12,.1,5)-6)<1e-10);assert.ok(Math.abs(thermal(12,.1,-5)+6)<1e-10);});
