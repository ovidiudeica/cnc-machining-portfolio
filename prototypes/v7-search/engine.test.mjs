import {test} from 'node:test';import assert from 'node:assert/strict';import {normalize,searchIndex} from './engine.mjs';
const records=[{key:'term:a',type:'term',title:{en:'Measurement accuracy',ro:'Exactitatea măsurării'},body:{en:'Metrology',ro:'Metrologie'}},{key:'lesson:b',type:'lesson',title:{en:'Cutting speed',ro:'Viteză de așchiere'},body:{en:'Spindle speed and measurement accuracy',ro:'Turație'}},{key:'term:c',type:'term',title:{en:'Precision',ro:'Precizie'},body:{en:'Measurement',ro:'Măsurare'}}];
test('normalization preserves technical punctuation',()=>assert.equal(normalize('  AȘCHIERE  Δr = D₂ − D₁  '),'aschiere δr = d2 − d1'));
test('Romanian diacritics and case',()=>assert.equal(searchIndex(records,'EXACTITATEA MASURARII').results[0].key,'term:a'));
test('English title outranks body match',()=>assert.equal(searchIndex(records,'measurement accuracy').results[0].key,'term:a'));
test('mixed language tokens',()=>assert.equal(searchIndex(records,'cutting aschiere').results[0].key,'lesson:b'));
test('type filter and result limit',()=>{assert.equal(searchIndex(records,'measurement',{type:'term',limit:1}).total,2);assert.equal(searchIndex(records,'measurement',{type:'term',limit:1}).results.length,1);});
test('empty and unmatched queries',()=>{assert.equal(searchIndex(records,'   ').total,0);assert.equal(searchIndex(records,'nonexistent').total,0);assert.throws(()=>searchIndex(records,'x',{limit:0}));});
test('deterministic ordering without input mutation',()=>{const before=structuredClone(records);assert.deepEqual(searchIndex(records,'measurement'),searchIndex([...records].reverse(),'measurement'));assert.deepEqual(records,before);});

import {technicalNormalize,codeTokens} from './engine.mjs';
const codeRecords=['G01','G010','G01.1','G10','M03','M030','G00'].map(c=>({key:'code:HAAS-MILL-'+c,type:'code',title:{en:c+' — Reference',ro:c+' — Referință'},body:{en:'Control reference',ro:'Referință comandă'}}));
test('exact CNC codes do not match longer or decimal codes',()=>{for(const c of ['G01','G010','G01.1','G10','M03','M030','G00'])assert.deepEqual(searchIndex(codeRecords,c.toLowerCase()).results.map(r=>r.key),['code:HAAS-MILL-'+c]);});
test('code tokens preserve leading zero and decimal precision',()=>assert.deepEqual(codeTokens('G01, G010; G01.1 / M03 (G00) XG01 G01X'),['g01','g010','g01.1','m03','g00']));
test('mixed technical query respects exact code boundary',()=>assert.equal(searchIndex(codeRecords,'G01 reference').total,1));
test('canonical code record outranks incidental mention',()=>{const mention={key:'lesson:example',type:'lesson',title:{en:'G01',ro:'G01'},body:{en:'G01',ro:'G01'}};assert.equal(searchIndex([mention,...codeRecords],'G01').results[0].key,'code:HAAS-MILL-G01');});
test('mathematical notation equivalence',()=>{assert.equal(technicalNormalize('Vf = fz × z × n'),technicalNormalize('Vf=fz*z*n'));assert.equal(technicalNormalize('Δr = (D₂ − D₁)/2'),technicalNormalize('Δr=(D2-D1) / 2'));assert.equal(technicalNormalize('10 ÷ 2'),technicalNormalize('10/2'));});
test('distinct technical symbols remain distinct',()=>{for(const [a,b] of [['±','+'],['Ø','0'],['π','p'],['≤','<'],['G01','G1'],['G01.1','G01']])assert.notEqual(technicalNormalize(a),technicalNormalize(b));});
test('formula search accepts equivalent notation',()=>{const f={key:'formula:feed',type:'formula',title:{en:'Feed',ro:'Avans'},body:{en:'Vf = fz × z × n',ro:'Vf = fz × z × n'}};assert.equal(searchIndex([f],'Vf=fz*z*n').total,1);});

import {synonymGroups,queryUnits,containsPhrase} from './synonyms.mjs';
const aliasRecords=[{key:'lesson:workholding',type:'lesson',title:{en:'Workholding',ro:'Fixarea piesei'},body:{en:'Milling setup',ro:'Pregatire frezare'}},{key:'term:clamping',type:'term',title:{en:'Workpiece clamping',ro:'Prinderea piesei'},body:{en:'Setup',ro:'Pregatire'}},{key:'term:cadence',type:'term',title:{en:'Cadence',ro:'Cadenta'},body:{en:'Other',ro:'Altul'}}];
test('curated aliases unique and nonempty',()=>{assert.equal(new Set(synonymGroups.flat()).size,synonymGroups.flat().length);assert.ok(synonymGroups.every(g=>g.length>=2));});
test('phrase aliases expand in both languages',()=>{for(const q of ['workholding','workpiece clamping','fixarea piesei','prinderea piesei'])assert.equal(searchIndex(aliasRecords,q).total,2);});
test('direct result ranks ahead of expanded result',()=>assert.equal(searchIndex(aliasRecords,'workpiece clamping').results[0].key,'term:clamping'));
test('phrase expansion retains additional constraints',()=>assert.deepEqual(searchIndex(aliasRecords,'prinderea piesei milling').results.map(r=>r.key),['lesson:workholding']));
test('phrase boundaries prevent acronym substring expansion',()=>{assert.equal(containsPhrase('cadence','cad'),false);assert.equal(containsPhrase('cad/cam','cad'),true);assert.equal(searchIndex(aliasRecords,'computer aided design').total,0);});
test('no expansion of exact CNC code tokens',()=>{assert.deepEqual(queryUnits('g01'),[{literal:'g01',alternatives:[]}]);assert.equal(searchIndex(codeRecords,'G01').total,1);});
test('accuracy and repeatability remain distinct',()=>{assert.equal(searchIndex(records,'repeatability').total,0);assert.equal(searchIndex(records,'measurement accuracy').results[0].key,'term:a');});
