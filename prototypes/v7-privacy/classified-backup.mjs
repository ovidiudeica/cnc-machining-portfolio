// ADR-V7-001: separate public educational review copies from restricted archives.
// No real-data migration or publication authority. Local filesystem only.
import {open,mkdir,realpath,stat,lstat,readdir,rename} from 'node:fs/promises';
import {resolve,relative,isAbsolute,join,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash,randomUUID} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {readBounded} from './owner-migrate.mjs';
import {readSet} from './backup-set.mjs';
import {recover} from './migration-vault.mjs';
import {restoreBrowserBackup} from './browser-backup.mjs';
import {openPrivateBundle} from '../../candidate-v7/assets/private/private-records.mjs';
import {copyReviewJson} from '../../candidate-v7/assets/data/public-learning-records.mjs';
import {prepareClassifiedReview} from '../../candidate-v7/assets/publication/classified-review.mjs';
import {POLICY_VERSION,assessDestination} from '../../candidate-v7/assets/data/classification.mjs';

const checkout=fileURLToPath(new URL('../../',import.meta.url));
const MAX=11*1024*1024;
const restrictedNames=['backup-set.json','browser.v2.json','learning.v5.json','repository.v2.json'];
const publicNames=['manifest.json','review.json'];
const hash=s=>createHash('sha256').update(s,'utf8').digest('hex');
const fail=()=>{throw Error('Backup validation failed');};
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const within=(parent,child)=>{const r=relative(parent,child);return !r||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('../')&&!r.startsWith('..\\'));};
const incompletePath=p=>resolve(p).split(/[\\/]+/).some(part=>part.endsWith('.incomplete'));
async function outside(path){
 if(incompletePath(path))fail();
 const p=await realpath(path),root=await realpath(checkout);
 if(incompletePath(p)||within(root,p)||!(await stat(p)).isDirectory())fail();
 return p;
}
async function directory(path){
 if(basename(resolve(path)).endsWith('.incomplete'))fail();
 const p=await outside(path);
 if(basename(p).endsWith('.incomplete'))fail();
 return p;
}
async function regularRead(dir,name,limit=MAX){
 const p=join(dir,name),s=await lstat(p);
 if(!s.isFile()||s.isSymbolicLink())fail();
 return readBounded(p,limit);
}
async function namesMatch(dir,expected,optional=[]){
 const actual=await readdir(dir);
 if(expected.some(n=>!actual.includes(n))||actual.some(n=>!expected.includes(n)&&!optional.includes(n)))fail();
}
async function exclusive(path,data){
 const f=await open(path,'wx',0o600);try{await f.writeFile(data,'utf8');await f.sync();}finally{await f.close();}
}
// Atomic directory visibility after persisted-byte validation. Interrupted
// writes remain .incomplete; no deletion, overwrite or crash durability claim.
async function persist(parent,prefix,files,verify,{afterWrite=async()=>{}}={}){
 const root=await outside(parent),final=join(root,prefix+'-'+randomUUID()),temp=final+'.incomplete';
 await mkdir(temp,{mode:0o700});
 for(const [name,data] of Object.entries(files)){
  await exclusive(join(temp,name),data);
  await afterWrite(name);
 }
 await verify(temp);
 await rename(temp,final);
 return final;
}
async function publicCandidate(request,options){
 const q=copyReviewJson(request);
 // No actual learning evidence or mixed legacy history in unencrypted copies.
 // This is a D01 educational review copy, not an approved project-wide backup.
 if(q.kind!=='lesson-history'||!['website','repository'].includes(q.destination)||!assessDestination('lessons',q.destination).allowed)fail();
 const {plan,payload}=await prepareClassifiedReview(q,options);
 if(plan.publicationAuthorized!==false||plan.authenticatedApproval!==false||plan.categories.length!==1||plan.categories[0]!=='lessons'||!isDeepStrictEqual(payload,q.payload))fail();
 return {version:1,kind:'educational-review-copy',policyVersion:POLICY_VERSION,request:q,plan};
}
async function verifyPublic(dir,options){
 await namesMatch(dir,publicNames);
 const raw=await regularRead(dir,'review.json'),m=JSON.parse(await regularRead(dir,'manifest.json',65536));
 if(!exact(m,['version','kind','bytes','sha256','reviewDigest','publicationAuthorized'])||m.version!==1||m.kind!=='educational-copy-integrity'||m.bytes!==Buffer.byteLength(raw)||m.sha256!==hash(raw)||m.publicationAuthorized!==false)fail();
 const stored=JSON.parse(raw),expected=await publicCandidate(stored.request,options);
 if(!isDeepStrictEqual(stored,expected)||m.reviewDigest!==expected.plan.digest)fail();
 return {kind:'educational-review-copy',integrityVerified:true,reviewDigest:expected.plan.digest,authenticatedApproval:false,publicationAuthorized:false,projectBackupComplete:false};
}
export async function createEducationalCopy(request,outputParent,options={},hooks={}){
 const candidate=await publicCandidate(request,options),raw=JSON.stringify(candidate);
 if(Buffer.byteLength(raw)>MAX)fail();
 const manifest=JSON.stringify({version:1,kind:'educational-copy-integrity',bytes:Buffer.byteLength(raw),sha256:hash(raw),reviewDigest:candidate.plan.digest,publicationAuthorized:false});
 const path=await persist(outputParent,'cnc-educational-review',{'review.json':raw,'manifest.json':manifest},async d=>{await verifyPublic(d,options);},hooks);
 return {directory:path,...await verifyEducationalCopy(path,options)};
}
export async function verifyEducationalCopy(path,options={}){
 return verifyPublic(await directory(path),options);
}
export async function recoverEducationalCopy(path,outputParent,options={},hooks={}){
 const source=await directory(path);await verifyPublic(source,options);
 const files=Object.fromEntries(await Promise.all(publicNames.map(async n=>[n,await regularRead(source,n)])));
 const out=await persist(outputParent,'cnc-educational-recovered',files,async d=>{await verifyPublic(d,options);},hooks);
 return {directory:out,...await verifyEducationalCopy(out,options)};
}
async function readRestricted(dir,password){
 // validation.json is historical advisory metadata, never trusted or copied.
 await namesMatch(dir,restrictedNames,['validation.json']);
 const files=Object.fromEntries(await Promise.all(restrictedNames.map(async n=>[n,await regularRead(dir,n)])));
 await readSet(async n=>files[n],password);
 // Decrypt and validate in memory; never return plaintext or infer mastery.
 await recover(files['repository.v2.json'],password);
 await restoreBrowserBackup(files['browser.v2.json'],password);
 await openPrivateBundle(files['learning.v5.json'],password);
 return files;
}
const restrictedReport=()=>({kind:'restricted-encrypted-copy',integrityVerified:true,archiveFormats:['repository-v2','browser-schema1-v2','learning-v5'],plaintextFilesWritten:false,migrationComplete:false,ownerStorageVerified:false,publicationAuthorized:false});
export async function verifyRestrictedCopy(path,password){
 await readRestricted(await directory(path),password);return restrictedReport();
}
export async function recoverRestrictedCopy(path,outputParent,password,hooks={}){
 const source=await directory(path),files=await readRestricted(source,password);
 const out=await persist(outputParent,'cnc-restricted-encrypted',files,async d=>{
  const persisted=await readRestricted(d,password);
  if(!isDeepStrictEqual(files,persisted))fail();
 },hooks);
 return {directory:out,...restrictedReport()};
}
