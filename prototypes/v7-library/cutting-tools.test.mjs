import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {toolReferences,filterTools} from './cutting-tools.mjs';
const data=JSON.parse(readFileSync(new URL('../v7-training/content/tools.json',import.meta.url)));const records=toolReferences(data);
test('ten unique source references',()=>{assert.equal(records.length,10);assert.equal(new Set(records.map(x=>x.id)).size,10);for(const x of records)assert.deepEqual(x.body,data[x.id].body);});
test('bilingual search and diacritics',()=>{assert.ok(filterTools(records,'runout').some(x=>x.id==='tools-06'));assert.ok(filterTools(records,'aschii').length);assert.equal(filterTools(records,'nonexistent-zzzz').length,0);});
test('missing reference rejected',()=>assert.throws(()=>toolReferences({})));
