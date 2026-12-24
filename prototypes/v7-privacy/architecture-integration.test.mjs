import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rename,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,basename} from 'node:path';
import catalog from '../../candidate-v7/assets/v7-training/catalog.mjs';
import {categories,assessDestination,destinationIds} from '../../candidate-v7/assets/data/classification.mjs';
import {createLearningReview,createWebsiteLearningReview} from '../../candidate-v7/assets/data/public-learning-records.mjs';
import {syntheticWebsiteReview} from '../../candidate-v7/assets/data/synthetic-learning-preview.mjs';
import {sealPrivateBundle,openPrivateBundle} from '../../candidate-v7/assets/private/private-records.mjs';
import {prepareClassifiedReview,matchClassifiedReview} from '../../candidate-v7/assets/publication/classified-review.mjs';
import {aboutCards,aboutSections,aboutSectionFor,aboutHref} from '../../candidate-v7/assets/about-registry.mjs';
import {sanitizeRoute} from '../../candidate-v7/assets/route-privacy.mjs';
import {createEducationalCopy,verifyEducationalCopy,recoverEducationalCopy,verifyRestrictedCopy,recoverRestrictedCopy} from './classified-backup.mjs';
import {migrateOwner} from './owner-migrate.mjs';
import {sealSet} from './backup-set.mjs';
import {restoreBrowserBackup} from './browser-backup.mjs';
import {recover} from './migration-vault.mjs';
const pw='synthetic-integration-only-ă🔐';
const sourceCommit='a'.repeat(40),asOf='2026-01-08T00:00:00.000Z';
const a='synthetic-learning-a',b='synthetic-learning-b',c='synthetic-learning-c';
const at=n=>'2026-01-0'+n+'T00:00:00.000Z';
const model=id=>({resourceId:id,currentVersion:'v2',versions:[{id:'v1',criteria:[{id:'c1',required:true,evidenceType:'theory'}]},{id:'v2',criteria:[{id:'c1',required:true,evidenceType:'theory'},{id:'c2',required:true,evidenceType:'simulation'}]}]});
const attempt=(id,resourceId,criterionVersion,day,outcomes,origin='chatgpt-reviewed')=>({id,resourceId,criterionVersion,at:at(day),outcomes,origin});
const bundle=()=>({version:5,records:{version:4,curriculumRevision:'synthetic-curriculum',criteria:[model(a),model(b),model(c)],attempts:[
 attempt('synthetic-old',a,'v1',1,{c1:true}),attempt('synthetic-best',a,'v2',2,{c1:true,c2:true}),attempt('synthetic-latest',a,'v2',3,{c1:true,c2:false}),attempt('synthetic-partial',a,'v2',4,{c1:true}),attempt('synthetic-legacy',b,'v2',2,{c1:true,c2:true},'legacy-unverified'),attempt('synthetic-baseline',c,'v2',2,{c1:true,c2:true})]},
 reviews:[{id:'synthetic-review',resourceId:a,criterionVersion:'v2',at:at(5),outcomes:{c1:true,c2:true}}],
 skills:[{id:'synthetic-skill-a',resources:[a]},{id:'synthetic-skill-b',resources:[b]}],evidence:[
 {id:'synthetic-practical-claim',skillId:'synthetic-skill-a',kind:'practical',reference:'SYNTHETIC-REFERENCE-NOT-FOR-WEBSITE',aiAssisted:true},{id:'synthetic-certificate-claim',skillId:'synthetic-skill-b',kind:'certificate',reference:'SYNTHETIC-CERTIFICATE-NOT-FOR-WEBSITE',aiAssisted:false}]});
const select=x=>({criteria:[a,b,c],attempts:x.records.attempts.map(r=>r.id),reviews:x.reviews.map(r=>r.id),skills:x.skills.map(r=>r.id),evidence:x.evidence.map(r=>r.id)});
const selection={results:[a,b,c],retention:[a,b,c],skills:['synthetic-skill-a','synthetic-skill-b']};
const request=payload=>({version:1,kind:'learning-records',sourceCommit,revision:'synthetic-preview-v1',destination:'website',payload,selection,asOf});
const declaration=p=>({version:p.version,policyVersion:p.policyVersion,sourceCommit:p.sourceCommit,revision:p.revision,destination:p.destination,digest:p.digest,contentReviewed:true,privacyReviewed:true,qaPassed:true});
const stage=catalog.stages[0],mod=catalog.modules.find(m=>m.id===stage.moduleIds[0]),lesson=mod.lessons[0],pair=s=>({en:s,ro:s+' RO'});
const lessonRequest=()=>({version:1,kind:'lesson-history',sourceCommit,revision:'synthetic-e2e',destination:'website',payload:[{schemaVersion:1,kind:'public-lesson',lessonId:lesson.id,moduleId:mod.id,stageId:stage.id,revision:'synthetic-v1',previousRevision:null,title:lesson.title,sections:{theory:[{id:'b1',title:pair('Synthetic heading'),body:pair('Synthetic text')}],'visual-lab':[{id:'b1',title:pair('Synthetic visual'),body:pair('Synthetic text')}],exercises:[{id:'e1',question:pair('Question'),modelAnswer:pair('Answer')}],assessment:[{id:'a1',question:pair('Question'),required:true,evidenceType:'theory'}],revision:[{id:'e1',question:pair('Review question'),modelAnswer:pair('Answer')}],references:[{id:'r1',title:pair('Reference'),url:'https://example.org/'}]},searchTerms:[pair('synthetic')],links:[]}]});
async function dirs(t){const dir=await mkdtemp(join(tmpdir(),'cnc-adr-e2e-'));t.after(()=>rm(dir,{recursive:true,force:true}));const out=join(dir,'out'),other=join(dir,'other');await mkdir(out);await mkdir(other);return {dir,out,other};}
test('ASI-01 classification through encrypted v5, selected v1, gate and actual UI projection',async()=>{
 const initial=bundle(),opened=await openPrivateBundle(await sealPrivateBundle(initial,pw),pw);
 const review=createLearningReview(opened,select(opened),'synthetic-preview-v1');
 const q=request(review),r=await prepareClassifiedReview(q);
 assert.deepEqual(r.payload,syntheticWebsiteReview());assert.deepEqual(r.payload,createWebsiteLearningReview(review,selection,asOf));
 assert.equal(r.payload.results[0].bestResult.id,'synthetic-best');assert.equal(r.payload.results[0].latestResult.id,'synthetic-latest');assert.equal(r.payload.results[0].latestAttempt.complete,false);
 assert.equal(r.payload.results[1].masteryCandidate,false);assert.ok(r.payload.results.every(x=>!x.officialMastery));assert.ok(r.payload.skills.every(x=>!x.practicalVerified&&!x.certified));
 assert.equal(r.payload.retention[2].reviewedAt,null);
 assert.ok(!JSON.stringify(r.payload).includes('NOT-FOR-WEBSITE'));assert.equal(r.plan.publicationAuthorized,false);
 const matched=await matchClassifiedReview(q,declaration(r.plan));assert.equal(matched.authenticatedApproval,false);assert.equal(matched.publicationAuthorized,false);
});
test('ASI-02 repository evidence cannot reuse website review identity or enter educational backup',async t=>{
 const {out}=await dirs(t),x=bundle(),review=createLearningReview(x,select(x),'synthetic-preview-v1'),q=request(review),r=await prepareClassifiedReview(q);
 const repo={version:q.version,kind:q.kind,sourceCommit:q.sourceCommit,revision:q.revision,destination:'repository',payload:review};
 const rr=await prepareClassifiedReview(repo);assert.notEqual(rr.plan.digest,r.plan.digest);assert.ok(JSON.stringify(rr.payload).includes('NOT-FOR-WEBSITE'));
 await assert.rejects(matchClassifiedReview(repo,declaration(r.plan)));await assert.rejects(createEducationalCopy(repo,out));
 await assert.rejects(createEducationalCopy(q,out));assert.deepEqual(await readdir(out),[]);
 const changed=structuredClone(q);changed.payload.evidence[0].reference='SYNTHETIC-CHANGED';assert.deepEqual((await prepareClassifiedReview(changed)).payload,r.payload);
 await assert.rejects(matchClassifiedReview(changed,declaration(r.plan)));
});
test('ASI-03 lesson gate to educational copy to independent recovery retains identity',async t=>{
 const {out,other}=await dirs(t),q=lessonRequest(),gate=await prepareClassifiedReview(q),copy=await createEducationalCopy(q,out),recovered=await recoverEducationalCopy(copy.directory,other);
 assert.equal(gate.plan.digest,copy.reviewDigest);assert.equal(recovered.reviewDigest,gate.plan.digest);assert.equal(recovered.projectBackupComplete,false);
 const r=JSON.parse(await readFile(join(recovered.directory,'review.json'),'utf8'));assert.deepEqual((await prepareClassifiedReview(r.request)).plan,r.plan);
 assert.equal((await verifyEducationalCopy(recovered.directory)).publicationAuthorized,false);
});
test('ASI-04 encrypted independent recovery of nonempty v5 feeds identical review but never publishes',async t=>{
 const {dir,out,other}=await dirs(t),repositoryFile=join(dir,'repo.json'),browserFile=join(dir,'browser.json');
 const legacy={journal:[{body:'SYNTHETIC-RESTRICTED-JOURNAL'}]},raw=JSON.stringify({format:'cnc-study-backup',schema:1,createdAt:at(1),records:[['intro:notes','SYNTHETIC-RESTRICTED-JOURNAL']]},null,2);
 await writeFile(repositoryFile,JSON.stringify(legacy));await writeFile(browserFile,raw);
 const migrated=await migrateOwner({repositoryFile,browserFile,outputParent:out,password:pw,curriculumRevision:'synthetic-curriculum'});
 // A separate, synthetic authenticated operational set with nonempty v5.
 const files={'repository.v2.json':await readFile(join(migrated.directory,'repository.v2.json'),'utf8'),'browser.v2.json':await readFile(join(migrated.directory,'browser.v2.json'),'utf8'),'learning.v5.json':await sealPrivateBundle(bundle(),pw)};
 const set=join(out,'synthetic-operational-set');await mkdir(set);
 for(const [name,bytes] of Object.entries({...files,'backup-set.json':sealSet(files,pw)}))await writeFile(join(set,name),bytes);
 const restored=await recoverRestrictedCopy(set,other,pw);assert.equal(restored.plaintextFilesWritten,false);assert.equal(restored.ownerStorageVerified,false);assert.equal(restored.migrationComplete,false);
 const read=n=>readFile(join(restored.directory,n),'utf8');assert.deepEqual(await recover(await read('repository.v2.json'),pw),legacy);assert.equal(await restoreBrowserBackup(await read('browser.v2.json'),pw),raw);
 const opened=await openPrivateBundle(await read('learning.v5.json'),pw);assert.deepEqual(opened,bundle());const r=await prepareClassifiedReview(request(createLearningReview(opened,select(opened),'synthetic-preview-v1')));
 assert.deepEqual(r.payload,syntheticWebsiteReview());assert.equal(r.plan.publicationAuthorized,false);assert.equal((await verifyRestrictedCopy(restored.directory,pw)).integrityVerified,true);
 assert.deepEqual((await readdir(restored.directory)).sort(),['backup-set.json','browser.v2.json','learning.v5.json','repository.v2.json']);
});
test('ASI-05 all seven data classes respect six destinations and never grant authority',()=>{
 assert.equal(Object.keys(categories).length,33);
 for(const c of [...Object.keys(categories),'unknown'])for(const d of destinationIds){const r=assessDestination(c,d);assert.equal(r.publicationAuthorized,false);assert.equal(r.manualReviewRequired,true);if(['D06','D07'].includes(r.classification)&&['repository','website','search-index'].includes(d))assert.equal(r.allowed,false);if(r.classification==='D03'&&d!=='repository')assert.equal(r.allowed,false);}
});
test('ASI-06 all twelve historical route IDs survive six-section classification EN/RO',async()=>{
 assert.equal(aboutSections.length,6);assert.equal(aboutCards.length,12);
 for(const c of aboutCards)for(const lang of ['en','ro']){
  const raw=aboutHref(c.id,lang)+'&secret=SYNTHETIC-PRIVATE';
  const r=await sanitizeRoute(raw,'#SYNTHETIC-PRIVATE');
  assert.equal('?'+r.q,aboutHref(c.id,lang));assert.equal(r.hash,'');assert.equal(aboutSectionFor(c.id)===null,c.id==='journal');
 }
});
test('ASI-07 incomplete ancestor blocks verification recovery and output on both systems',async t=>{
 const {out,other}=await dirs(t),r=await createEducationalCopy(lessonRequest(),out),parent=join(out,'synthetic.incomplete');await mkdir(parent);
 const moved=join(parent,basename(r.directory));await rename(r.directory,moved);
 await assert.rejects(verifyEducationalCopy(moved));await assert.rejects(recoverEducationalCopy(moved,other));await assert.rejects(createEducationalCopy(lessonRequest(),parent));assert.deepEqual(await readdir(other),[]);assert.deepEqual(await readdir(parent),[basename(moved)]);
});
