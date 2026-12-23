import {mkdir,writeFile,rename,rm,readFile,mkdtemp} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
import {verifyReview} from './review-gate.mjs';
import {loadReleaseBase} from './rehearse-release.mjs';
import {updateKnowledge} from '../assets/publication/knowledge-update.mjs';
import {validateHistory} from '../assets/publication/versions.mjs';
export async function materialize(bundle,review,sourceCommit,outputRoot){
 const report=await verifyReview(bundle,review,sourceCommit);
 const base=await loadReleaseBase(),history=structuredClone(bundle.history),{heads}=validateHistory(history);
 const knowledge=updateKnowledge(base,{generation:1,active:history});
 const root=resolve(outputRoot);await mkdir(root,{recursive:true});
 const destination=join(root,report.digest),temp=await mkdtemp(join(root,'.staging-'));
 const files={'history.json':history,'lessons.json':Object.fromEntries(heads),'knowledge.json':knowledge,'manifest.json':{version:1,digest:report.digest,sourceCommit,status:'review-candidate',authenticatedApproval:false,published:false}};
 try{for(const [name,value] of Object.entries(files))await writeFile(join(temp,name),JSON.stringify(value,null,2)+'\n',{flag:'wx'});
 // A nonempty existing destination cannot be replaced by directory rename.
 await rename(temp,destination);
 return {destination,digest:report.digest,published:false};
 }finally{await rm(temp,{recursive:true,force:true});}
}
