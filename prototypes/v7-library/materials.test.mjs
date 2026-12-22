import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {materialReferences,filterMaterials} from './materials.mjs';
const data=JSON.parse(readFileSync(new URL('../v7-training/content/materials.json',import.meta.url)));const records=materialReferences(data);
test('ten unique source references',()=>{assert.equal(records.length,10);assert.equal(new Set(records.map(x=>x.id)).size,10);for(const x of records)assert.deepEqual(x.body,data[x.id].body);});
test('bilingual search and diacritics',()=>{assert.ok(filterMaterials(records,'residual stresses').some(x=>x.id==='materials-09'));assert.ok(filterMaterials(records,'tensiuni reziduale').some(x=>x.id==='materials-09'));assert.ok(filterMaterials(records,'oteluri').some(x=>x.id==='materials-02'));assert.equal(filterMaterials(records,'nonexistent-zzzz').length,0);});
test('missing reference rejected',()=>assert.throws(()=>materialReferences({})));
