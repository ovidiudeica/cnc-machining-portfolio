import {writeFile,rename,rm,mkdtemp} from 'node:fs/promises';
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
 const files={'history.json':history,'lessons.json':Object.fromEntries(heads),'knowledge.json':knowledge,'manifest.json':{version:1,digest:report.digest,sourceCommit,status:'review-candidate',authenticatedApproval:false,published:false}};
 for(const [name,value] of Object.entries(files))await writeFile(join(temp,name),JSON.stringify(value,null,2)+'\n',{flag:'wx',mode:0o600});
 // A nonempty existing destination cannot be replaced by directory rename.
 await rename(temp,destination);
 return {destination,localReviewRoot:root,digest:report.digest,authenticatedApproval:false,publicationAuthorized:false,transferAuthorized:false,published:false};
 }catch(error){try{await rm(root,{recursive:true,force:true});}catch(cleanup){throw new AggregateError([error,cleanup],'Review materialization and cleanup failed');}throw error;}
}
