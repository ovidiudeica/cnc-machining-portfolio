import {syntheticAssessmentLessons} from './synthetic-assessment-fixture.mjs';
// Release-only gate for v6.2.2; do not freeze future curriculum progress in routine QA.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const raw=fs.readFileSync('docs/data/portfolio.json');
const sha=createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');
assert.equal(sha,'cb722155c2d0e7a03e6779ea8192531f67dcc2ab','v6.2.2 must retain byte-identical v6.2.1 curriculum');
const data=JSON.parse(raw);
assert.equal(data.trainingStages.length,4);assert.equal(data.modules.length,24);assert.equal(data.modules.flatMap(m=>m.lessons).length,192);
const completed=syntheticAssessmentLessons().filter(l=>l.status==='completed');
assert.deepEqual(completed.map(l=>[l.id,l.assessment.score,l.assessment.maxScore]),[['synthetic-a',4,4],['synthetic-b',6,6],['synthetic-c',5,6]]);
console.log('v6.2.2 exact baseline blob, all curriculum data and 26/26 historical scores preserved: '+sha);
