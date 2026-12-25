import {writeFile,rename,rm,mkdtemp,readFile,readdir,open} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {realpath,lstat,chmod} from 'node:fs/promises';
import {verifyReview} from './review-gate.mjs';
import {loadReleaseBase} from './rehearse-release.mjs';
import {updateKnowledge} from '../assets/publication/knowledge-update.mjs';
import {validateHistory} from '../assets/publication/versions.mjs';
export async function materialize(bundle,review,sourceCommit,...destinationOverrides){
 if(destinationOverrides.length)throw Error('Caller destination forbidden');
 bundle=structuredClone(bundle);review=structuredClone(review);
 const report=await verifyReview(bundle,review,sourceCommit);
 const base=await loadReleaseBase(),history=structuredClone(bundle.history),{heads}=validateHistory(history);
 const knowledge=updateKnowledge(base,{generation:1,active:history});
 // Local review only: OS temporary storage is not certified protected staging.
 const parent=await realpath(tmpdir());
 if(!(await lstat(parent)).isDirectory())throw Error('Invalid temporary parent');
 const root=await mkdtemp(join(parent,'cnc-review-'));
 try{
 await chmod(root,0o700);
 const destination=join(root,'review-candidate');
 const temp=await mkdtemp(join(root,'.staging-'));
 const files={'history.json':history,'lessons.json':Object.fromEntries(heads),'knowledge.json':knowledge};
 const bytes=Object.fromEntries(Object.entries(files).map(([name,value])=>[name,JSON.stringify(value,null,2)+'\n']));
 const hash=value=>createHash('sha256').update(value).digest('hex');
 const manifest={version:2,digest:report.digest,sourceCommit,status:'review-candidate',authenticatedApproval:false,published:false,files:Object.fromEntries(Object.entries(bytes).map(([name,value])=>[name,hash(value)]))};
 bytes['manifest.json']=JSON.stringify(manifest,null,2)+'\n';
 for(const [name,value] of Object.entries(bytes))await writeFile(join(temp,name),value,{flag:'wx',mode:0o600});
 for(const [name,value] of Object.entries(bytes))if(!(await readFile(join(temp,name))).equals(Buffer.from(value)))throw Error('Staged bytes mismatch');
 // A nonempty existing destination cannot be replaced by directory rename.
 await rename(temp,destination);
 return {destination,localReviewRoot:root,digest:report.digest,authenticatedApproval:false,publicationAuthorized:false,transferAuthorized:false,published:false};
 }catch(error){try{await rm(root,{recursive:true,force:true});}catch(cleanup){throw new AggregateError([error,cleanup],'Review materialization and cleanup failed');}throw error;}
}

// Reimport compares against independently supplied review inputs, not a self-asserted manifest.
export async function verifyStagedReview(directory,bundle,review,sourceCommit){
 bundle=structuredClone(bundle);review=structuredClone(review);
 const report=await verifyReview(bundle,review,sourceCommit);
 const history=structuredClone(bundle.history),{heads}=validateHistory(history),knowledge=updateKnowledge(await loadReleaseBase(),{generation:1,active:history});
 const files={'history.json':history,'lessons.json':Object.fromEntries(heads),'knowledge.json':knowledge};
 const bytes=Object.fromEntries(Object.entries(files).map(([name,value])=>[name,JSON.stringify(value,null,2)+'\n']));
 const manifest={version:2,digest:report.digest,sourceCommit,status:'review-candidate',authenticatedApproval:false,published:false,files:Object.fromEntries(Object.entries(bytes).map(([name,value])=>[name,createHash('sha256').update(value).digest('hex')]))};
 bytes['manifest.json']=JSON.stringify(manifest,null,2)+'\n';
 const initialDirectory=await lstat(directory);
 const verifyDirectory=async()=>{const current=await lstat(directory);if(!initialDirectory.isDirectory()||!current.isDirectory()||current.dev!==initialDirectory.dev||current.ino!==initialDirectory.ino||JSON.stringify((await readdir(directory)).sort())!==JSON.stringify(Object.keys(bytes).sort()))throw Error('Staged review mismatch');};
 await verifyDirectory();
 for(const [name,value] of Object.entries(bytes)){const path=join(directory,name),stat=await lstat(path);if(!stat.isFile()||stat.nlink!==1||stat.size!==Buffer.byteLength(value))throw Error('Staged review mismatch');const handle=await open(path,'r');try{const opened=await handle.stat();if(!opened.isFile()||opened.nlink!==1||opened.dev!==stat.dev||opened.ino!==stat.ino||opened.size!==stat.size)throw Error('Staged review mismatch');if(!(await handle.readFile()).equals(Buffer.from(value)))throw Error('Staged review mismatch');const after=await handle.stat(),current=await lstat(path);if(after.nlink!==1||after.size!==stat.size||!current.isFile()||current.nlink!==1||current.dev!==stat.dev||current.ino!==stat.ino||current.size!==stat.size)throw Error('Staged review mismatch');}finally{await handle.close();}}
 await verifyDirectory();
 return {digest:report.digest,verified:true,authenticatedApproval:false,publicationAuthorized:false,published:false};
}
