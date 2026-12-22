import {test} from 'node:test';import assert from 'node:assert/strict';import {syntheticSummary,learningSummary} from './progress.mjs';
test('synthetic counts derived from attempts',()=>{const s=syntheticSummary();assert.equal(s.total,8);assert.equal(s.mastered,1);assert.equal(s.started,3);assert.equal(s.groups.length,4)});
test('partial stage never mastered',()=>{const s=syntheticSummary();assert.equal(s.groups[0].status,'needs-improvement');assert.equal(s.groups[2].status,'not-started')});
const c={revision:'v1',resources:[{id:'x',criterionVersion:'v1',required:['a']}]},m={version:3,curriculumRevision:'v1',attempts:[]};
test('missing hierarchy rejected',()=>assert.throws(()=>learningSummary(m,c,[])));
test('duplicate hierarchy rejected',()=>assert.throws(()=>learningSummary(m,c,[{ids:['x','x']}])));
test('unknown hierarchy rejected',()=>assert.throws(()=>learningSummary(m,c,[{ids:['y']}])));
test('all mandatory children mastered',()=>{const a={id:'a',resourceId:'x',criterionVersion:'v1',at:'2026-01-01T00:00:00.000Z',evidenceType:'theory',outcomes:{a:true}};assert.equal(learningSummary({...m,attempts:[a]},c,[{ids:['x']}]).status,'mastered')});
