import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {drawingReferences,filterDrawings,limits,stack,clearance} from './drawings.mjs';
const data=JSON.parse(readFileSync(new URL('../v7-training/content/drawings.json',import.meta.url)));const records=drawingReferences(data);
test('ten source references and two visuals',()=>{assert.equal(records.length,10);assert.equal(records.reduce((n,x)=>n+x.visuals.length,0),2);for(const x of records){assert.deepEqual(x.body,data[x.id].body);assert.deepEqual(x.visuals,data[x.id].visuals);}});
test('search',()=>{assert.ok(filterDrawings(records,'orthographic').some(x=>x.id==='drawings-02'));assert.equal(filterDrawings(records,'nonexistent-zzzz').length,0);});
test('asymmetric limits',()=>assert.deepEqual(limits(12,-.01,.03),[11.99,12.03]));
test('worst-case stack',()=>{const [n,t]=stack(20,.1,30,.2);assert.equal(n,50);assert.ok(Math.abs(t-.3)<1e-12);});
test('clearance and interference',()=>{assert.ok(Math.abs(clearance(10.02,10)-.02)<1e-12);assert.ok(clearance(10,10.02)<0);});
test('invalid inputs',()=>{assert.throws(()=>limits(12,.03,-.01));assert.throws(()=>stack(20,-.1,30,.2));assert.throws(()=>clearance(0,10));assert.throws(()=>drawingReferences({}));});
