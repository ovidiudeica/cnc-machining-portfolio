import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {filterTerms} from './glossary.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));const records=read('./glossary.json');
test('all 204 terms preserve source educational fields',()=>{assert.deepEqual(records,read('../../docs/data/portfolio.json').glossary.map(({id,title,definition,category})=>({id,title,definition,category})));assert.equal(new Set(records.map(x=>x.id)).size,204);});
test('bilingual diacritic insensitive search',()=>{for(const q of ['Spindle','arbore principal','PIESA DE PRELUCRAT','TERM-001'])assert.ok(filterTerms(records,q).length);assert.equal(filterTerms(records,'nonexistent-zzzz').length,0);});
test('category and query intersect',()=>{const a=filterTerms(records,'spindle','Machine components');assert.ok(a.length);assert.ok(a.every(x=>x.category.en==='Machine components'));});
