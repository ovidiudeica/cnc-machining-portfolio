import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../assets/v7-training/catalog.mjs';
import {prepareRelease} from '../assets/publication/release-plan.mjs';
import {rehearse} from './rehearse-release.mjs';
const pair=(en,ro)=>({en,ro});
const stage=catalog.stages[0],mod=catalog.modules.find(m=>m.id===stage.moduleIds[0]),lesson=mod.lessons[0];
const block={id:'b1',title:pair('Synthetic heading','Titlu sintetic'),body:pair('Synthetic educational text','Text didactic sintetic')};
const exercise={id:'e1',question:pair('Synthetic question','Întrebare sintetică'),modelAnswer:pair('Synthetic answer','Răspuns sintetic')};
const fixture={schemaVersion:1,kind:'public-lesson',lessonId:lesson.id,moduleId:mod.id,stageId:stage.id,revision:'synthetic-v1',previousRevision:null,title:lesson.title,sections:{theory:[block],'visual-lab':[block],exercises:[exercise],assessment:[{id:'a1',question:exercise.question,required:true,evidenceType:'theory'}],revision:[exercise],references:[{id:'r1',title:pair('Example reference','Referință exemplu'),url:'https://example.org/'}]},searchTerms:[pair('synthetic','sintetic')],links:[]};
test('synthetic release and rollback',async()=>{const history=[fixture],plan=await prepareRelease(history);const result=await rehearse({history,plan});assert.equal(result.published,false);assert.equal(result.activeRevisions,1);assert.equal(result.rollbackVerified,true);});
test('changed package rejected',async()=>{const history=[fixture],plan=await prepareRelease(history);const changed=structuredClone(history);changed[0].sections.theory[0].body.en='Changed text';await assert.rejects(rehearse({history:changed,plan}));});
test('forged publication status rejected',async()=>{const history=[fixture],plan=await prepareRelease(history);await assert.rejects(rehearse({history,plan:{...plan,published:true}}));});

import {verifyReview} from './review-gate.mjs';
const sourceCommit='a'.repeat(40);
async function reviewFixture(){const history=[fixture],plan=await prepareRelease(history);return {bundle:{history,plan},review:{version:1,sourceCommit,digest:plan.digest,contentReviewed:true,privacyReviewed:true,qaPassed:true}};}
test('review evidence matches exact revision but is not authentication',async()=>{const {bundle,review}=await reviewFixture();const report=await verifyReview(bundle,review,sourceCommit);assert.equal(report.reviewEvidenceMatched,true);assert.equal(report.authenticatedApproval,false);assert.equal(report.published,false);});
test('review cannot transfer to another commit',async()=>{const {bundle,review}=await reviewFixture();await assert.rejects(verifyReview(bundle,review,'b'.repeat(40)));});
test('missing privacy review blocks rehearsal',async()=>{const {bundle,review}=await reviewFixture();await assert.rejects(verifyReview(bundle,{...review,privacyReviewed:false},sourceCommit));});
test('changed digest blocks review',async()=>{const {bundle,review}=await reviewFixture();await assert.rejects(verifyReview(bundle,{...review,digest:'0'.repeat(64)},sourceCommit));});

import {materialize,verifyStagedReview} from './materialize-release.mjs';
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('materialize review snapshot without publication',async()=>{const {bundle,review}=await reviewFixture();const out=await materialize(bundle,review,sourceCommit);try{const manifest=JSON.parse(await readFile(join(out.destination,'manifest.json'),'utf8'));const lessons=JSON.parse(await readFile(join(out.destination,'lessons.json'),'utf8'));const knowledge=JSON.parse(await readFile(join(out.destination,'knowledge.json'),'utf8'));for(const k of ['published','authenticatedApproval','publicationAuthorized','transferAuthorized'])assert.equal(out[k],false);assert.equal(manifest.published,false);assert.equal(manifest.authenticatedApproval,false);assert.deepEqual(lessons[fixture.lessonId],fixture);assert.equal(knowledge.activeRevisions[0].revision,fixture.revision);assert.equal(knowledge.index.length,615);assert.equal(knowledge.index.filter(r=>r.type==='exercise').length,50);assert.equal(knowledge.index.filter(r=>r.type==='project').length,10);assert.deepEqual(await readdir(out.localReviewRoot),['review-candidate']);}finally{await rm(out.localReviewRoot,{recursive:true,force:true});}});
test('invalid review rejected',async()=>{const {bundle,review}=await reviewFixture();await assert.rejects(materialize(bundle,{...review,qaPassed:false},sourceCommit));});
test('caller destination and traversal rejected',async()=>{const {bundle,review}=await reviewFixture();for(const p of ['docs','../docs',tmpdir(),undefined])await assert.rejects(materialize(bundle,review,sourceCommit,p),/Caller destination forbidden/);});
test('symlink destination rejected without write',async()=>{const {symlink}=await import('node:fs/promises');const root=await mkdtemp(join(tmpdir(),'cnc-boundary-'));try{const {bundle,review}=await reviewFixture();await symlink(root,join(root,'alias'),'junction');await assert.rejects(materialize(bundle,review,sourceCommit,join(root,'alias')),/Caller destination forbidden/);assert.deepEqual(await readdir(root),['alias']);}finally{await rm(root,{recursive:true,force:true});}});
test('forged authority rejected before materialization',async()=>{const {bundle,review}=await reviewFixture();for(const k of ['authenticatedApproval','publicationAuthorized','transferAuthorized','published'])await assert.rejects(materialize(bundle,{...review,[k]:true},sourceCommit));});

import fsPromises from 'node:fs/promises';
import {syncBuiltinESMExports} from 'node:module';
for(const operation of ['chmod','mkdtemp','writeFile','rename','rm'])test('MAT cleanup fault '+operation,async()=>{
 const {bundle,review}=await reviewFixture();
 const original={...fsPromises};let root,triggered=false;
 const fault=new Error('synthetic '+operation),cleanup=new Error('synthetic cleanup');
 fsPromises.mkdtemp=async (...args)=>{if(operation==='mkdtemp'&&root){triggered=true;throw fault;}const p=await original.mkdtemp(...args);if(!root)root=p;return p;};
 if(operation!=='mkdtemp'&&operation!=='rm')fsPromises[operation]=async()=>{triggered=true;throw fault;};
 if(operation==='rm'){fsPromises.writeFile=async()=>{triggered=true;throw fault;};fsPromises.rm=async()=>{throw cleanup;};}
 syncBuiltinESMExports();
 try{await assert.rejects(materialize(bundle,review,sourceCommit),e=>operation==='rm'?e instanceof AggregateError&&e.errors[0]===fault&&e.errors[1]===cleanup:e===fault);assert.ok(triggered);assert.ok(root);if(operation!=='rm')await assert.rejects(original.lstat(root),{code:'ENOENT'});}
 finally{for(const k of ['mkdtemp','chmod','writeFile','rename','rm'])fsPromises[k]=original[k];syncBuiltinESMExports();if(root)await original.rm(root,{recursive:true,force:true});}
});
test('MAT effective POSIX permissions', {skip:process.platform==='win32'},async()=>{const {bundle,review}=await reviewFixture();const out=await materialize(bundle,review,sourceCommit);try{for(const p of [out.localReviewRoot,out.destination])assert.equal((await fsPromises.stat(p)).mode&0o777,0o700);for(const name of await readdir(out.destination))assert.equal((await fsPromises.stat(join(out.destination,name))).mode&0o777,0o600);}finally{await rm(out.localReviewRoot,{recursive:true,force:true});}});

import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('MAT tracked materialization reference inventory',()=>{
 const cwd=fileURLToPath(new URL('../../',import.meta.url));
 const result=spawnSync('git',['grep','-Il','-E','materialize-release|materialize[[:space:]]*\\(','HEAD','--','*.mjs','*.js','*.html','*.yml','*.yaml','*.sh','*.json','*.ts','*.py'],{cwd,encoding:'utf8',maxBuffer:1024*1024,timeout:10000});
 assert.equal(result.status,0);
 const paths=result.stdout.trim().split('\n').map(p=>p.replace(/^HEAD:/,'')).sort();
 assert.deepEqual(paths,['candidate-v7/tools/materialize-release.mjs','candidate-v7/tools/rehearse-release.test.mjs']);
});

test('RIR06 manifest binds exact staged payload bytes',async()=>{const {createHash}=await import('node:crypto');const {bundle,review}=await reviewFixture();const out=await materialize(bundle,review,sourceCommit);try{const m=JSON.parse(await readFile(join(out.destination,'manifest.json'),'utf8'));assert.equal(m.version,2);assert.deepEqual(Object.keys(m.files).sort(),['history.json','knowledge.json','lessons.json']);for(const [name,digest] of Object.entries(m.files))assert.equal(createHash('sha256').update(await readFile(join(out.destination,name))).digest('hex'),digest);assert.equal(m.published,false);}finally{await rm(out.localReviewRoot,{recursive:true,force:true});}});

test('RIR06 reimport rejects physical corruption even with recomputed manifest hash',async()=>{const {bundle,review}=await reviewFixture();const out=await materialize(bundle,review,sourceCommit);try{assert.equal((await verifyStagedReview(out.destination,bundle,review,sourceCommit)).verified,true);const p=join(out.destination,'knowledge.json'),m=join(out.destination,'manifest.json');const changed=Buffer.concat([await readFile(p),Buffer.from(' ')]);await fsPromises.writeFile(p,changed);const manifest=JSON.parse(await readFile(m,'utf8'));manifest.files['knowledge.json']=(await import('node:crypto')).createHash('sha256').update(changed).digest('hex');await fsPromises.writeFile(m,JSON.stringify(manifest,null,2)+'\n');await assert.rejects(verifyStagedReview(out.destination,bundle,review,sourceCommit),/Staged review mismatch/);}finally{await rm(out.localReviewRoot,{recursive:true,force:true});}});

test('RIR06 reimport rejects unmanifested payload and directory aliases',async()=>{const {bundle,review}=await reviewFixture();const out=await materialize(bundle,review,sourceCommit);try{const extra=join(out.destination,'unexpected.json');await fsPromises.writeFile(extra,'{}');await assert.rejects(verifyStagedReview(out.destination,bundle,review,sourceCommit),/Staged review mismatch/);await rm(extra);const alias=join(out.localReviewRoot,'alias');await fsPromises.symlink(out.destination,alias,'junction');await assert.rejects(verifyStagedReview(alias,bundle,review,sourceCommit),/Staged review mismatch/);assert.equal((await verifyStagedReview(out.destination,bundle,review,sourceCommit)).verified,true);}finally{await rm(out.localReviewRoot,{recursive:true,force:true});}});

 test('RIR06 reimport rejects hard-linked staged payloads',async()=>{const {bundle,review}=await reviewFixture();const out=await materialize(bundle,review,sourceCommit);try{const alias=join(out.localReviewRoot,'external-alias.json');await fsPromises.link(join(out.destination,'history.json'),alias);await assert.rejects(verifyStagedReview(out.destination,bundle,review,sourceCommit),/Staged review mismatch/);await rm(alias);assert.equal((await verifyStagedReview(out.destination,bundle,review,sourceCommit)).verified,true);}finally{await rm(out.localReviewRoot,{recursive:true,force:true});}});

 test('RIR06 reimport rejects replacement between path inspection and open',async()=>{const {bundle,review}=await reviewFixture();const out=await materialize(bundle,review,sourceCommit);const original=fsPromises.open;const target=join(out.destination,'history.json');let swapped=false;try{fsPromises.open=async(path,...args)=>{if(path===target&&!swapped){swapped=true;const bytes=await readFile(target);await fsPromises.rename(target,join(out.localReviewRoot,'original.json'));await fsPromises.writeFile(target,bytes);}return original(path,...args);};syncBuiltinESMExports();await assert.rejects(verifyStagedReview(out.destination,bundle,review,sourceCommit),/Staged review mismatch/);assert.equal(swapped,true);}finally{fsPromises.open=original;syncBuiltinESMExports();await rm(out.localReviewRoot,{recursive:true,force:true});}});

 test('RIR06 reimport rejects directory replacement during verification',async()=>{const {bundle,review}=await reviewFixture();const out=await materialize(bundle,review,sourceCommit);const original=fsPromises.open;let swapped=false;try{fsPromises.open=async(path,...args)=>{if(!swapped&&path===join(out.destination,'history.json')){swapped=true;const previous=join(out.localReviewRoot,'previous');await fsPromises.rename(out.destination,previous);await fsPromises.symlink(previous,out.destination,'junction');}return original(path,...args);};syncBuiltinESMExports();await assert.rejects(verifyStagedReview(out.destination,bundle,review,sourceCommit),/Staged review mismatch/);assert.equal(swapped,true);}finally{fsPromises.open=original;syncBuiltinESMExports();await rm(out.localReviewRoot,{recursive:true,force:true});}});

test('RIR06 pre-promotion rejects unmanifested staging payload and cleans root',async()=>{
 const {bundle,review}=await reviewFixture();
 const original={writeFile:fsPromises.writeFile,rename:fsPromises.rename};
 let root, injected=false, promoted=false;
 try{
  fsPromises.writeFile=async(path,...args)=>{
   await original.writeFile(path,...args);
   if(!injected&&String(path).endsWith('manifest.json')){
    injected=true;
    root=join(path,'..','..');
    await original.writeFile(join(path,'..','unexpected.json'),'{}',{flag:'wx'});
   }
  };
  fsPromises.rename=async(...args)=>{promoted=true;return original.rename(...args);};
  syncBuiltinESMExports();
  await assert.rejects(materialize(bundle,review,sourceCommit),/Staged review mismatch/);
  assert.equal(injected,true);
  assert.equal(promoted,false);
  await assert.rejects(fsPromises.lstat(root),{code:'ENOENT'});
 }finally{
  Object.assign(fsPromises,original);syncBuiltinESMExports();
  if(root)await rm(root,{recursive:true,force:true});
 }
});
