import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {evaluateQuiz} from './assessment.mjs';
const data=JSON.parse(readFileSync(new URL('./activities.json',import.meta.url)));const q=data['intro-intro'].quiz;
test('perfect single attempt',()=>assert.equal(evaluateQuiz(q,q.map(x=>x.correct)).status,'perfect'));
test('incomplete is not failed',()=>assert.equal(evaluateQuiz(q,q.map(()=>null)).status,'incomplete'));
test('partial attempt',()=>assert.equal(evaluateQuiz(q,q.map((x,i)=>i===0?(x.correct+1)%x.options.length:x.correct)).status,'needs-improvement'));
test('zero correct',()=>assert.equal(evaluateQuiz(q,q.map(x=>(x.correct+1)%x.options.length)).status,'not-passed'));
test('invalid answer rejected',()=>assert.throws(()=>evaluateQuiz(q,q.map(()=>99))));
test('duplicate question rejected',()=>assert.throws(()=>evaluateQuiz([q[0],q[0]],[0,0])));
test('source projection parity',()=>{const source=JSON.parse(readFileSync(new URL('../../docs/data/portfolio.json',import.meta.url)));const bi=x=>({en:x.en,ro:x.ro});const expected=Object.fromEntries(source.modules.flatMap(m=>m.lessons).filter(l=>l.exercises?.length||l.revisionQuiz?.length).map(l=>[l.id,{exercises:(l.exercises??[]).map(e=>({question:bi(e.question),answer:bi(e.answer)})),quiz:(l.revisionQuiz??[]).map(q=>({id:q.id,question:bi(q.question),options:q.options.map(bi),correct:q.correct,feedback:bi(q.feedback)}))}]));assert.deepEqual(data,expected)});
