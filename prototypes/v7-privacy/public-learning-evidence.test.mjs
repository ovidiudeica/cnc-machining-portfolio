import test from 'node:test';
import assert from 'node:assert/strict';
import {syntheticWebsiteReview} from '../../candidate-v7/assets/data/synthetic-learning-preview.mjs';
test('PLE-01 fixed synthetic review version and explicit non-authorization',()=>{
 const p=syntheticWebsiteReview();assert.equal(p.schemaVersion,1);assert.equal(p.sourceRevision,'synthetic-preview-v1');assert.equal(p.publicationAuthorized,false);assert.equal(p.manualReviewRequired,true);assert.equal(p.scope,'selected-records-only');assert.equal(p.results.length,3);
});
test('PLE-02 best/latest complete/latest attempt stay distinct',()=>{
 const r=syntheticWebsiteReview().results[0];assert.equal(r.bestResult.id,'synthetic-best');assert.equal(r.bestResult.correct,2);assert.equal(r.latestResult.id,'synthetic-latest');assert.equal(r.latestResult.correct,1);assert.equal(r.latestAttempt.id,'synthetic-partial');assert.equal(r.latestAttempt.complete,false);assert.equal(r.currentVersion,'v2');
});
test('PLE-03 provenance and no official mastery',()=>{
 const p=syntheticWebsiteReview();assert.equal(p.results[0].masteryCandidate,true);assert.equal(p.results[1].masteryCandidate,false);assert.equal(p.results[1].bestResult.origin,'legacy-unverified');assert.ok(p.results.every(x=>x.officialMastery===false));
});
test('PLE-04 retention actual review and baseline distinct',()=>{
 const p=syntheticWebsiteReview();assert.equal(p.retention[0].retention,'recalled');assert.equal(p.retention[0].reviewCount,1);assert.equal(p.retention[1].retention,'not-reviewed');assert.equal(p.retention[2].retention,'not-reviewed');assert.equal(p.retention[2].reviewedAt,null);assert.equal(p.retention[2].reviewCount,0);
});
test('PLE-05 theoretical and simulation candidates never imply practical or certified',()=>{
 const p=syntheticWebsiteReview();assert.equal(p.skills[0].theoryCandidate,true);assert.equal(p.skills[0].simulationCandidate,true);assert.ok(p.skills.every(x=>x.practicalVerified===false&&x.certified===false));
});
test('PLE-06 no raw outcomes, history or evidence references in projection',()=>{
 const s=JSON.stringify(syntheticWebsiteReview());for(const v of ['outcomes','"history"','SYNTHETIC-REFERENCE-NOT-FOR-WEBSITE','SYNTHETIC-CERTIFICATE-NOT-FOR-WEBSITE','synthetic-practical-claim','synthetic-certificate-claim','synthetic-old'])assert.ok(!s.includes(v));
});
test('PLE-07 deterministic and independent preview snapshots',()=>{
 const p=syntheticWebsiteReview(),q=syntheticWebsiteReview();assert.deepEqual(p,q);p.results[0].officialMastery=true;assert.equal(syntheticWebsiteReview().results[0].officialMastery,false);
});
