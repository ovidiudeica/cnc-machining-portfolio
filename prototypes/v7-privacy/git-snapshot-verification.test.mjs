import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {verifyGitSnapshot} from '../../candidate-v7/tools/git-snapshot-verification.mjs';
import {verifyLocalReview} from '../../candidate-v7/tools/local-review-verification.mjs';
const b=s=>Buffer.from(s),h=x=>createHash('sha256').update(x).digest('hex');
const wire=x=>b(JSON.stringify(Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:a>b?1:0))));
async function fixture(fn){const d=mkdtempSync(join(tmpdir(),'agr-snapshot-'));try{const g=(...a)=>execFileSync('git',['-C',d,...a],{stdio:['ignore','pipe','pipe']}).toString().trim();g('init','-q','--object-format=sha1');g('config','user.name','Synthetic');g('config','user.email','synthetic@example.invalid');writeFileSync(join(d,'fixture.txt'),'one');g('add','.');g('commit','-qm','source');const source=g('rev-parse','HEAD'),tree=g('rev-parse','HEAD^{tree}');const manifest=(mode='100644',version=2)=>b(JSON.stringify({version,files:[version===2?{path:'fixture.txt',mode,digest:h(b('one'))}:{path:'fixture.txt',digest:h(b('one'))}]}));const x={version:1,repositoryId:'local-'+h(b(source)),sourceCommit:source,sourceTree:tree,policyVersion:'v1',revision:'synthetic-v1',destination:'repository',purpose:'pre-exposure-review',candidateCommit:null,prHead:null};const run=(y=x,m=manifest(),merge=null,root=d)=>verifyGitSnapshot(root,wire({...y,candidateDigest:h(m)}),m,merge);const release=()=>{g('commit','--allow-empty','-qm','candidate');const head=g('rev-parse','HEAD');return {...x,purpose:'release-review',candidateCommit:head,prHead:head}};const merge=(r,t=tree)=>g('commit-tree',t,'-p',source,'-p',r.prHead,'-m','synthetic merge');await fn({d,g,x,run,release,merge,manifest,tree});}finally{rmSync(d,{recursive:true,force:true});}}
test('AGRI-17 correct parents wrong merge tree rejected',()=>fixture(async({d,g,run,release,merge,manifest})=>{const r=release();writeFileSync(join(d,'fixture.txt'),'different');g('add','.');const bad=merge(r,g('write-tree'));g('reset','--hard','HEAD');await assert.rejects(run(r,manifest(),bad));const m=manifest('100644',1);await assert.rejects(verifyLocalReview(d,wire({...r,candidateDigest:h(m)}),m,m,bad));}));
test('AGRI-18 exact merge snapshot',()=>fixture(async({run,release,merge,manifest,tree})=>{const r=release(),s=merge(r);const v=await run(r,manifest(),s);assert.equal(v.tree,tree);assert.equal(v.mergeSha,s);assert.equal(v.localSnapshotVerified,true);}));
test('AGRI-19 executable mode bound',()=>fixture(async({g,x,run,manifest})=>{g('update-index','--chmod=+x','fixture.txt');g('commit','-qm','mode');const head=g('rev-parse','HEAD'),r={...x,purpose:'release-review',candidateCommit:head,prHead:head};await assert.rejects(run(r));assert.equal((await run(r,manifest('100755'))).localSnapshotVerified,true);}));
test('AGRI-20 symlink and incompatible path rejected',()=>fixture(async({d,g,x,run})=>{writeFileSync(join(d,'CON'),'x');g('add','.');g('commit','-qm','unsafe');let head=g('rev-parse','HEAD');await assert.rejects(run({...x,purpose:'release-review',candidateCommit:head,prHead:head}));g('reset','--hard',x.sourceCommit);const blob=g('rev-parse','HEAD:fixture.txt');g('update-index','--add','--cacheinfo','120000,'+blob+',link');g('commit','-qm','link');head=g('rev-parse','HEAD');await assert.rejects(run({...x,purpose:'release-review',candidateCommit:head,prHead:head}));}));
test('AGRI-21 unrelated ancestry rejected',()=>fixture(async({g,x,run,tree})=>{const head=g('commit-tree',tree,'-m','unrelated');g('checkout','--detach',head);await assert.rejects(run({...x,purpose:'release-review',candidateCommit:head,prHead:head}));}));
test('AGRI-22 clone identity is lineage only',()=>fixture(async({d,x,run,manifest})=>{const clone=mkdtempSync(join(tmpdir(),'agr-clone-'));try{execFileSync('git',['clone','-q','--no-local',d,clone]);const a=await run(),c=await run(x,manifest(),null,clone);assert.equal(a.localRepositoryId,c.localRepositoryId);assert.equal(c.providerIdentity,'unavailable');}finally{rmSync(clone,{recursive:true,force:true});}}));
test('AGRI-23 controlled concurrent input mutation cannot change snapshot',()=>fixture(async({d,x,run,manifest})=>{const m=manifest(),pending=run(x,m);m.fill(0);writeFileSync(join(d,'fixture.txt'),'dirty');const r=await pending;assert.equal(r.localSnapshotVerified,true);assert.equal(r.workingTreeVerified,false);}));
test('AGRI-24 unsafe local config rejected',()=>fixture(async({g,run})=>{g('config','core.fsmonitor','false');await assert.rejects(run());g('config','--unset','core.fsmonitor');assert.equal((await run()).localSnapshotVerified,true);}));
test('AGRI-25 v1 compatibility and no authority',()=>fixture(async({d,x,run,manifest})=>{const m=manifest('100644',1);assert.equal((await verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),m,m,null)).localManifestVerified,true);await assert.rejects(run(x,m));const r=await run();for(const k of ['workingTreeVerified','checkoutVerified','providerVerified','authenticatedApproval','publicationAuthorized','published'])assert.equal(r[k],false);}));

import {boundedBytes,boundedGit,verifyObject,pathInventory,validateConfig} from '../../candidate-v7/tools/git-evidence-boundary.mjs';
import {mkdirSync,chmodSync,readFileSync} from 'node:fs';
test('AGRI-26 exact commit and tree object identities',()=>fixture(async({d,x,tree,run})=>{const git=boundedGit(d);assert.ok(verifyObject(git,'commit',x.sourceCommit).length);assert.ok(verifyObject(git,'tree',tree).length);assert.equal((await run()).localSnapshotVerified,true);}));
test('AGRI-27 incompatible object bytes rejected',()=>fixture(async({d,x})=>{assert.throws(()=>verifyObject(()=>b('corrupt'),'commit',x.sourceCommit),/integrity/);assert.throws(()=>verifyObject(boundedGit(d),'tree',x.sourceCommit));}));
test('AGRI-28 separate process HEAD mutation rejected',()=>fixture(async({d,g,run})=>{const pending=run();g('commit','--allow-empty','-qm','concurrent');await assert.rejects(pending);}));
test('AGRI-29 separate process config mutation rejected',()=>fixture(async({g,run})=>{const pending=run();g('config','core.fsmonitor','false');await assert.rejects(pending);}));
test('AGRI-30 cumulative command budget',()=>fixture(async({d})=>{const git=boundedGit(d,{maxCommands:1});git('rev-parse','HEAD');assert.throws(()=>git('rev-parse','HEAD'),/budget/);assert.throws(()=>boundedGit(d,{deadlineMs:0})('rev-parse','HEAD'),/budget/);}));
test('AGRI-31 bounds before copy',()=>{assert.throws(()=>boundedBytes(new Uint8Array(1048577)),/bound/);assert.throws(()=>boundedBytes('string'),/bound/);const a=b('one'),c=boundedBytes(a);a.fill(0);assert.equal(c.toString(),'one');});
test('AGRI-32 hierarchical path collisions',()=>{assert.throws(()=>pathInventory(['Folder/a','folder/b']),/collision/);assert.doesNotThrow(()=>pathInventory(['Folder/a','Folder/b']));});
test('AGRI-33 alternates grafts and submodule rejection',()=>fixture(async({d,g,x,run})=>{for(const f of ['objects/info/alternates','info/grafts','shallow']){const p=join(d,'.git',f);writeFileSync(p,'');try{await assert.rejects(run());}finally{rmSync(p);}}g('update-index','--add','--cacheinfo','160000,'+x.sourceCommit+',module');g('commit','-qm','gitlink');const head=g('rev-parse','HEAD');await assert.rejects(run({...x,purpose:'release-review',candidateCommit:head,prHead:head}));}));
test('AGRI-34 v1 input bytes isolated',()=>fixture(async({d,x,manifest})=>{const m=manifest('100644',1),raw=wire({...x,candidateDigest:h(m)});const pending=verifyLocalReview(d,raw,m,m,null);m.fill(0);raw.fill(0);assert.equal((await pending).localManifestVerified,true);}));
test('AGRI-35 configuration values and authority boundary',()=>fixture(async({d,g,run})=>{g('config','core.filemode','invalid');assert.throws(()=>validateConfig(boundedGit(d)));g('config','core.filemode','true');const r=await run();assert.equal(r.providerIdentity,'unavailable');assert.equal(r.authenticatedApproval,false);assert.equal(r.publicationAuthorized,false);}));

test('AGRI-36 reconstructed: physical loose blob corruption rejected by both verifiers',()=>fixture(async({d,g,x,run,manifest})=>{const id=g('rev-parse','HEAD:fixture.txt');{const objectPath=join(d,'.git','objects',id.slice(0,2),id.slice(2));chmodSync(objectPath,0o600);writeFileSync(objectPath,'corrupt');assert.equal(readFileSync(objectPath,'utf8'),'corrupt');}await assert.rejects(run());const m=manifest('100644',1);await assert.rejects(verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),m,m,null));}));
test('AGRI-37 reconstructed: physical loose tree corruption rejected by both verifiers',()=>fixture(async({d,x,tree,run,manifest})=>{{const objectPath=join(d,'.git','objects',tree.slice(0,2),tree.slice(2));chmodSync(objectPath,0o600);writeFileSync(objectPath,'corrupt');assert.equal(readFileSync(objectPath,'utf8'),'corrupt');}await assert.rejects(run());const m=manifest('100644',1);await assert.rejects(verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),m,m,null));}));
test('AGRI-44 reconstructed: v1 rejects alternate object stores, grafts and shallow markers',()=>fixture(async({d,x,manifest})=>{const m=manifest('100644',1),run=()=>verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),m,m,null);assert.equal((await run()).localManifestVerified,true);for(const f of ['objects/info/alternates','info/grafts','shallow']){const p=join(d,'.git',f);writeFileSync(p,'');try{await assert.rejects(run());}finally{rmSync(p);}}assert.equal((await run()).localManifestVerified,true);}));

test('AGRI-38 reconstructed: real Git subprocess timeout fails closed',()=>fixture(async({d})=>{const git=boundedGit(d,{commandMs:100,deadlineMs:5000});assert.throws(()=>git('-c','alias.synthetic-wait=!exec sleep 1','synthetic-wait'),e=>e.code==='ETIMEDOUT');}));
test('AGRI-43 reconstructed: v1 rejects reserved and trailing-dot paths',()=>fixture(async({d,g,x})=>{for(const name of ['CON','trailing.']){writeFileSync(join(d,name),'x');g('add','.');g('commit','-qm','unsafe');const head=g('rev-parse','HEAD');const files=[{path:'fixture.txt',digest:h(b('one'))},{path:name,digest:h(b('x'))}].sort((a,b)=>a.path<b.path?-1:1);const m=b(JSON.stringify({version:1,files}));await assert.rejects(verifyLocalReview(d,wire({...x,purpose:'release-review',candidateCommit:head,prHead:head,candidateDigest:h(m)}),m,m,null));g('reset','--hard',x.sourceCommit);}}));
test('AGRI-45 reconstructed: v1 and v2 preserve non-authoritative evidence boundary',()=>fixture(async({d,x,run,manifest})=>{const m=manifest('100644',1);const a=await verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),m,m,null),c=await run();assert.equal(a.localGitVerified,true);assert.equal(c.localSnapshotVerified,true);assert.equal(a.localRepositoryId,c.localRepositoryId);for(const v of [a,c]){assert.equal(v.providerIdentity,'unavailable');for(const k of ['checkoutVerified','providerVerified','authenticatedApproval','publicationAuthorized','published'])assert.equal(v[k],false);}}));

import {symlinkSync} from 'node:fs';
import {syncBuiltinESMExports} from 'node:module';
import fs from 'node:fs';
import cp from 'node:child_process';
// Deterministic boundary injection: real fixture mutations at command/read boundaries,
// not a claim of asynchronous mutation inside a kernel read or Git subprocess.
async function injectOnce(module,key,match,mutate,fn){const original=module[key];let fired=false;module[key]=function(...args){const result=original.apply(this,args);if(!fired&&match(args)){fired=true;mutate();}return result;};syncBuiltinESMExports();try{await fn();assert.equal(fired,true,'mutation hook reached');}finally{module[key]=original;syncBuiltinESMExports();}}
test('AGRI-39 reconstructed: HEAD mutation after first HEAD command rejected',()=>fixture(async({g,run})=>{await injectOnce(cp,'execFileSync',a=>Array.isArray(a[1])&&a[1].slice(-2).join(' ')==='rev-parse HEAD',()=>g('commit','--allow-empty','-qm','mutation'),async()=>{await assert.rejects(run());});}));
test('AGRI-40 reconstructed: config mutation after local config read rejected',()=>fixture(async({g,run})=>{await injectOnce(cp,'execFileSync',a=>Array.isArray(a[1])&&a[1].slice(-4).join(' ')==='--local --no-includes --null --list',()=>g('config','user.name','Changed'),async()=>{await assert.rejects(run());});}));
test('AGRI-41 reconstructed: file mutation after descriptor read rejected',()=>fixture(async({d,x,manifest})=>{const m=manifest('100644',1);await injectOnce(fs,'readSync',a=>Buffer.isBuffer(a[1])&&a[1].length===4,()=>writeFileSync(join(d,'fixture.txt'),'two'),async()=>{await assert.rejects(verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),m,m,null));});}));
test('AGRI-42 reconstructed: symlink replacement after descriptor open rejected',()=>fixture(async({d,x,manifest})=>{const m=manifest('100644',1),p=join(d,'fixture.txt');await injectOnce(fs,'openSync',a=>a[0]===p,()=>{rmSync(p);symlinkSync('missing',p);},async()=>{await assert.rejects(verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),m,m,null));});}));

import {inspectProviderClaim} from '../../candidate-v7/tools/provider-authority.mjs';
const authorityInput=(x,m)=>({issuer:'synthetic',audience:'cnc',repositoryId:x.repositoryId,purpose:x.purpose,digest:h(m),head:x.candidateCommit??x.sourceCommit,policy:x.policyVersion,destination:x.destination,authorId:'actor-1'});
const authorityClaim=e=>({...e,actorId:'actor-2',role:'independent-reviewer',approvalId:'approval-1',issuedAt:100,expiresAt:200,revoked:false,revision:1});
const authorityState={now:150,revision:1,usedApprovalIds:[]};
function assertDenied(r,reason){assert.equal(r.reason,reason);assert.equal(r.providerIdentity,'unavailable');for(const k of Object.keys(r).filter(k=>!['reason','providerIdentity'].includes(k)))assert.equal(r[k],false);assert.ok(Object.isFrozen(r));}
test('AGRA-10 actual v1 evidence cannot authenticate provider',()=>fixture(async({d,x,manifest})=>{const m=manifest('100644',1),v=await verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),m,m,null),e=authorityInput(x,m);assert.equal(v.localGitVerified,true);assert.equal(v.localRepositoryId,e.repositoryId);assertDenied(inspectProviderClaim(e,authorityClaim(e),authorityState),'provider-unavailable');assertDenied(inspectProviderClaim(e,{...authorityClaim(e),...v},authorityState),'invalid-structure');}));
test('AGRA-11 actual v2 evidence cannot authenticate provider',()=>fixture(async({x,run,manifest})=>{const m=manifest(),v=await run(),e=authorityInput(x,m);assert.equal(v.localSnapshotVerified,true);assert.equal(v.localRepositoryId,e.repositoryId);assertDenied(inspectProviderClaim(e,authorityClaim(e),authorityState),'provider-unavailable');assertDenied(inspectProviderClaim(e,{...authorityClaim(e),...v},authorityState),'invalid-structure');}));
test('AGRA-12 actual local evidence rejected as provider claim',()=>fixture(async({d,x,run,manifest})=>{const m=manifest('100644',1),a=await verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),m,m,null),b=await run(),e=authorityInput(x,m);for(const v of [a,b]){assertDenied(inspectProviderClaim(e,v,authorityState),'invalid-structure');assertDenied(inspectProviderClaim(e,{...v,providerVerified:true,authenticatedApproval:true},authorityState),'invalid-structure');}}));
test('AGRA-13 changed manifest rejected by both verifiers and authority binding',()=>fixture(async({d,x,run,manifest})=>{const m=manifest('100644',1),bad=Buffer.from(m);bad[bad.length-1]=0;await assert.rejects(verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),bad,bad,null));await assert.rejects(run(x,bad));const e=authorityInput(x,m);assertDenied(inspectProviderClaim(e,{...authorityClaim(e),digest:h(bad)},authorityState),'binding-mismatch');}));
test('AGRA-14 real release evidence remains fail closed on replay and stale head',()=>fixture(async({d,x,run,release,merge,manifest})=>{const r=release(),s=merge(r),m=manifest('100644',1),a=await verifyLocalReview(d,wire({...r,candidateDigest:h(m)}),m,m,s),b=await run(r,manifest(),s);assert.equal(a.mergeSha,s);assert.equal(b.mergeSha,s);for(const bytes of [m,manifest()]){const e=authorityInput(r,bytes),c=authorityClaim(e);assertDenied(inspectProviderClaim(e,c,authorityState),'provider-unavailable');assertDenied(inspectProviderClaim(e,c,{...authorityState,usedApprovalIds:[c.approvalId]}),'replay-or-revision-rejected');assertDenied(inspectProviderClaim(e,{...c,head:x.sourceCommit},authorityState),'binding-mismatch');}}));

import {inspectIntegratedExposure} from '../../candidate-v7/tools/exposure-integration.mjs';
import {prepareClassifiedReview} from '../../candidate-v7/assets/publication/classified-review.mjs';
import {prepareReviewIdentity} from '../../candidate-v7/assets/publication/review-identity.mjs';
import {createLearningReview} from '../../candidate-v7/assets/data/public-learning-records.mjs';
test('IGQ-07 actual local Git evidence cannot elevate integrated exposure',()=>fixture(async({d,x,run,manifest})=>{
 const m=manifest('100644',1),a=await verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),m,m,null),c=await run();
 assert.equal(a.localGitVerified,true);assert.equal(c.localSnapshotVerified,true);
 const payload=createLearningReview({version:5,records:{version:4,curriculumRevision:'synthetic',criteria:[],attempts:[]},reviews:[],skills:[],evidence:[]},{criteria:[],attempts:[],reviews:[],skills:[],evidence:[]},'synthetic-v1');
 const request={version:1,kind:'learning-records',sourceCommit:x.sourceCommit,revision:'synthetic-v1',destination:'repository',payload};
 const prepared=await prepareClassifiedReview(request),bytes=b(JSON.stringify(prepared.payload));
 const q={...x,policyVersion:prepared.plan.policyVersion,candidateDigest:h(bytes)},identity=wire(q),p=await prepareReviewIdentity(identity,bytes);
 const expected={...authorityInput(q,bytes),digest:h(b(JSON.stringify(['v7-exposure-integration-v1',prepared.plan.digest,p.digest,1])))};
 const input={request,options:{},bytes,identity,expected,state:authorityState};
 assert.equal((await inspectIntegratedExposure({...input,claim:authorityClaim(expected)})).reason,'provider-unavailable');
 for(const evidence of [a,c]){const result=await inspectIntegratedExposure({...input,claim:{...authorityClaim(expected),...evidence}});assert.equal(result.reason,'invalid-structure');for(const k of ['authenticatedApproval','publicationAuthorized','transferAuthorized','published'])assert.equal(result[k],false);}
}));

test('IGQ-08 manifest digest cannot replace classified payload or provider digest',()=>fixture(async({d,x,run,manifest})=>{
 const m=manifest('100644',1),a=await verifyLocalReview(d,wire({...x,candidateDigest:h(m)}),m,m,null),c=await run();
 assert.equal(a.localGitVerified,true);assert.equal(c.localSnapshotVerified,true);
 const payload=createLearningReview({version:5,records:{version:4,curriculumRevision:'synthetic',criteria:[],attempts:[]},reviews:[],skills:[],evidence:[]},{criteria:[],attempts:[],reviews:[],skills:[],evidence:[]},'synthetic-v1');
 const request={version:1,kind:'learning-records',sourceCommit:x.sourceCommit,revision:'synthetic-v1',destination:'repository',payload};
 const prepared=await prepareClassifiedReview(request),bytes=b(JSON.stringify(prepared.payload));
 const q={...x,policyVersion:prepared.plan.policyVersion,candidateDigest:h(bytes)},identity=wire(q),p=await prepareReviewIdentity(identity,bytes);
 const expected={...authorityInput(q,bytes),digest:h(b(JSON.stringify(['v7-exposure-integration-v1',prepared.plan.digest,p.digest,1])))};
 const input={request,options:{},bytes,identity,expected,state:authorityState};
 assert.equal((await inspectIntegratedExposure({...input,claim:authorityClaim(expected)})).reason,'provider-unavailable');

 for(const manifestBytes of [m,manifest()]){
  assert.notEqual(h(manifestBytes),h(bytes));
  assert.notEqual(h(manifestBytes),expected.digest);
  const cases=[
   {...input,identity:wire({...q,candidateDigest:h(manifestBytes)}),claim:authorityClaim(expected)},
   {...input,bytes:manifestBytes,claim:authorityClaim(expected)},
   {...input,expected:{...expected,digest:h(manifestBytes)},claim:authorityClaim({...expected,digest:h(manifestBytes)})},
   {...input,claim:{...authorityClaim(expected),digest:h(manifestBytes)}}
  ];
  const reasons=['invalid-or-unavailable-evidence','payload-bytes-mismatch','provider-binding-mismatch','binding-mismatch'];
  for(let i=0;i<cases.length;i++){const result=await inspectIntegratedExposure(cases[i]);assert.equal(result.reason,reasons[i]);for(const k of ['authenticatedApproval','publicationAuthorized','transferAuthorized','published'])assert.equal(result[k],false);}
 }
}));

import {sealPrivateBundle,openPrivateBundle} from '../../candidate-v7/assets/private/private-records.mjs';
test('IGQ-09 v4 records preserved inside encrypted v5 bundle',async()=>{
 const bundle={version:5,records:{version:4,curriculumRevision:'synthetic',criteria:[],attempts:[]},reviews:[],skills:[],evidence:[]};
 const password='synthetic-v4-regression-only';
 const encrypted=await sealPrivateBundle(bundle,password);
 assert.equal(JSON.parse(encrypted).version,5);
 const recovered=await openPrivateBundle(encrypted,password);
 assert.equal(recovered.records.version,4);assert.deepEqual(recovered,bundle);
 await assert.rejects(sealPrivateBundle({...bundle,records:{...bundle.records,version:99}},password));
});
