import test from 'node:test';
import assert from 'node:assert/strict';
import {syntheticReviewFixture,syntheticWebsiteReview} from '../../candidate-v7/assets/data/synthetic-learning-preview.mjs';
import {syntheticSections} from '../../candidate-v7/assets/data/synthetic-six-sections.mjs';
import {createLearningReview} from '../../candidate-v7/assets/data/public-learning-records.mjs';
import {sealPrivateBundle,openPrivateBundle} from '../../candidate-v7/assets/private/private-records.mjs';
import {conserveHistorical,recoverHistorical,reconcileHistorical} from './historical-conservation.mjs';
const ids=['dashboard','assessments','revision','skills','courses','portfolio'];
test('LRCI-01 encrypted v5 roundtrip preserves selected v1 and fixed companion projection',async()=>{
 const {review:r}=syntheticReviewFixture(),b={version:5,records:r.records,reviews:r.reviews,skills:r.skills,evidence:r.evidence};
 const before=syntheticSections('website',ids),pw='synthetic-integration-only';
 const raw=await sealPrivateBundle(b,pw),opened=await openPrivateBundle(raw,pw);
 assert.deepEqual(opened,b);assert.ok(!raw.includes('NOT-FOR-WEBSITE'));
 assert.deepEqual(createLearningReview(opened,{criteria:r.records.criteria.map(x=>x.resourceId),attempts:r.records.attempts.map(x=>x.id),reviews:r.reviews.map(x=>x.id),skills:r.skills.map(x=>x.id),evidence:r.evidence.map(x=>x.id)},r.revision),r);
 assert.deepEqual(syntheticSections('website',ids),before);
 const w=syntheticWebsiteReview();assert.equal(w.results[0].bestResult.id,'synthetic-best');assert.equal(w.results[0].latestResult.id,'synthetic-latest');assert.equal(w.results[0].latestAttempt.complete,false);assert.equal(w.retention[2].reviewedAt,null);
 assert.ok(w.results.every(x=>!x.officialMastery));assert.ok(w.skills.every(x=>!x.practicalVerified&&!x.certified));
});
test('LRCI-02 historical conservation remains isolated from both website projections',()=>{
 const x={schemaVersion:1,kind:'synthetic-historical-conservation',sourceRevision:'synthetic-rev',manifest:{version:2,legacyEvidence:[{path:['journal'],value:[{body:'SYNTHETIC-JOURNAL-ONLY'}],verification:'unverified'}]},browserRaw:JSON.stringify({format:'cnc-study-backup',schema:1,createdAt:'2026-01-01T00:00:00Z',records:[['synthetic:notes','SYNTHETIC-NOTE-ONLY'],['synthetic:mistakes',[{id:'SYNTHETIC-MISTAKE-ONLY',date:'2026-01-01',count:1,selected:0,resolved:false}]]]},null,2)};
 const before=syntheticSections('website',ids),r=conserveHistorical(x);assert.deepEqual(recoverHistorical(x),{manifest:x.manifest,browserRaw:x.browserRaw});assert.equal(reconcileHistorical(x,x).reconciliationStatus,'incomplete');assert.deepEqual(r.rows.map(x=>x.classification).sort(),['D03','D06','D06']);
 assert.deepEqual(syntheticSections('website',ids),before);assert.doesNotMatch(JSON.stringify([before,syntheticWebsiteReview()]),/SYNTHETIC-(JOURNAL|NOTE|MISTAKE)-ONLY|NOT-FOR-WEBSITE|evidenceIds|outcomes/);
 assert.throws(()=>syntheticSections('search-index',ids));
});
