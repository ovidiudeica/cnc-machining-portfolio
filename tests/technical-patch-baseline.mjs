// Release-specific comparison. Run with full Git history: node tests/technical-patch-baseline.mjs
// Intentionally separate from routine QA so future approved learning progress is not frozen.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const baseline='c85e8c15e17cac95c1b49c4cd43b37ec69dd970d';
const old=JSON.parse(execFileSync('git',['show',baseline+':docs/data/portfolio.json'],{encoding:'utf8',maxBuffer:8*1024*1024}));
const now=JSON.parse(fs.readFileSync('docs/data/portfolio.json','utf8'));
const a=old.modules.find(m=>m.id==='intro'),b=now.modules.find(m=>m.id==='intro');
assert.equal(now.modules.length,24);assert.equal(now.modules.flatMap(m=>m.lessons).length,192);
for(let i=0;i<3;i++){
 const p=a.lessons[i],q=b.lessons[i];
 for(const k of ['id','status','assessment','assessmentAttempts','recordedAnswers','simulations','interactiveTools','objectives','diagram','illustrations'])assert.deepEqual(q[k],p[k],q.id+' '+k);
 assert.deepEqual(q.revisionQuiz.map(x=>[x.id,x.correct]),p.revisionQuiz.map(x=>[x.id,x.correct]));
 assert.deepEqual(q.reviewQuestions.map(x=>x.id),p.reviewQuestions.map(x=>x.id));
}
const masked=JSON.parse(JSON.stringify(now));
masked.modules.find(m=>m.id==='intro').lessons.splice(0,3,...a.lessons.slice(0,3));
assert.deepEqual(masked,old,'Outside audited lesson objects, curriculum must be unchanged for this patch');
console.log('v6.2.1 baseline comparison passed: 24 modules, 192 lessons, all historical records, stable question identities, other 189 lessons and all non-lesson data unchanged.');
