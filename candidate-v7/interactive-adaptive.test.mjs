import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createPractice,practiceFeedback,evaluateQuiz} from './assets/v7-training/assessment.mjs';
const source=JSON.parse(await readFile(new URL('./assets/v7-training/activities.json',import.meta.url),'utf8'));
const quizzes=Object.values(source).map(x=>x.quiz);
test('IAF-01 all 26 questions preserve source identity and model index under shuffle',()=>{
 let count=0;for(const q of quizzes){const before=structuredClone(q),s=createPractice(q,()=>0);assert.deepEqual(s.order.slice().sort((a,b)=>a-b),q.map((_,i)=>i));assert.notDeepEqual(s.order,q.map((_,i)=>i));for(const [i,question] of q.entries()){assert.deepEqual(s.options[i].slice().sort((a,b)=>a-b),question.options.map((_,j)=>j));s.answers[i]=question.correct;count++;}const r=practiceFeedback(q,s);assert.equal(r.result.correct,q.length);assert.equal(r.result.status,'perfect');assert.ok(r.feedback.every(x=>x.correct));assert.deepEqual(q,before);}assert.equal(count,26);
});
test('IAF-02 partial attempt gives no per-question feedback',()=>{const q=quizzes[0],s=createPractice(q);s.answers[0]=q[0].correct;const r=practiceFeedback(q,s);assert.equal(r.result.status,'incomplete');assert.deepEqual(r.feedback,[]);});
test('IAF-03 wrong answers preserve bilingual source model and explanation',()=>{for(const q of quizzes){const s=createPractice(q);s.answers=q.map(x=>(x.correct+1)%x.options.length);const r=practiceFeedback(q,s);assert.equal(r.result.correct,0);assert.equal(r.result.status,'not-passed');for(const [i,x] of r.feedback.entries()){assert.equal(x.id,q[i].id);assert.equal(x.correct,false);assert.deepEqual(x.model,q[i].options[q[i].correct]);assert.deepEqual(x.explanation,q[i].feedback);for(const lang of ['en','ro'])assert.ok(x.explanation[lang].trim());}}});
test('IAF-04 retry starts fresh, invalid random source and invalid answer rejected',()=>{const q=quizzes[0],s=createPractice(q,()=>0);s.answers[0]=q[0].correct;s.graded=true;const next=createPractice(q,()=>0.99);assert.ok(next.answers.every(x=>x===null));assert.equal(next.graded,false);assert.notDeepEqual(next.order,s.order);assert.throws(()=>createPractice(q,()=>1));assert.throws(()=>evaluateQuiz(q,q.map(()=>999)));});
