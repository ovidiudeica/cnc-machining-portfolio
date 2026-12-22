import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {machineReferences,filterMachines} from './machines.mjs';
const data=JSON.parse(readFileSync(new URL('../v7-training/content/anatomy.json',import.meta.url)));const records=machineReferences(data);
test('ten unique source references',()=>{assert.equal(records.length,10);assert.equal(new Set(records.map(x=>x.id)).size,10);for(const x of records)assert.deepEqual(x.body,data[x.id].body);});
test('bilingual search',()=>{assert.ok(filterMachines(records,'encoders').some(x=>x.id==='anatomy-02'));assert.ok(filterMachines(records,'rigidity').some(x=>x.id==='anatomy-04'));assert.equal(filterMachines(records,'nonexistent-zzzz').length,0);});
test('missing reference rejected',()=>assert.throws(()=>machineReferences({})));
