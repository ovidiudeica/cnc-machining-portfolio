import {test} from 'node:test';import assert from 'node:assert/strict';import {normalize,searchIndex} from './engine.mjs';
const records=[{key:'term:a',type:'term',title:{en:'Measurement accuracy',ro:'Exactitatea măsurării'},body:{en:'Metrology',ro:'Metrologie'}},{key:'lesson:b',type:'lesson',title:{en:'Cutting speed',ro:'Viteză de așchiere'},body:{en:'Spindle speed and measurement accuracy',ro:'Turație'}},{key:'term:c',type:'term',title:{en:'Precision',ro:'Precizie'},body:{en:'Measurement',ro:'Măsurare'}}];
test('normalization preserves technical punctuation',()=>assert.equal(normalize('  AȘCHIERE  Δr = D₂ − D₁  '),'aschiere δr = d2 − d1'));
test('Romanian diacritics and case',()=>assert.equal(searchIndex(records,'EXACTITATEA MASURARII').results[0].key,'term:a'));
test('English title outranks body match',()=>assert.equal(searchIndex(records,'measurement accuracy').results[0].key,'term:a'));
test('mixed language tokens',()=>assert.equal(searchIndex(records,'cutting aschiere').results[0].key,'lesson:b'));
test('type filter and result limit',()=>{assert.equal(searchIndex(records,'measurement',{type:'term',limit:1}).total,2);assert.equal(searchIndex(records,'measurement',{type:'term',limit:1}).results.length,1);});
test('empty and unmatched queries',()=>{assert.equal(searchIndex(records,'   ').total,0);assert.equal(searchIndex(records,'nonexistent').total,0);assert.throws(()=>searchIndex(records,'x',{limit:0}));});
test('deterministic ordering without input mutation',()=>{const before=structuredClone(records);assert.deepEqual(searchIndex(records,'measurement'),searchIndex([...records].reverse(),'measurement'));assert.deepEqual(records,before);});
