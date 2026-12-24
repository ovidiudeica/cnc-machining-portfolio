import {boundedBytes,boundedGit,verifyObject,pathInventory,configStamp,validateConfig} from './git-evidence-boundary.mjs';
// Synthetic-only immutable object snapshot companion v2. No provider authority.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {realpathSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {prepareReviewIdentity} from '../assets/publication/review-identity.mjs';
const fail=()=>{throw Error('Snapshot evidence rejected')};
const hash=b=>createHash('sha256').update(b).digest('hex');
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const wire=x=>Buffer.from(JSON.stringify(x));
const safe=p=>p.length<=240&&p.split('/').every(s=>/^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(s)&&!s.endsWith('.')&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(s));
export async function verifyGitSnapshot(root,raw,candidate,mergeSha=null){
 const manifest=boundedBytes(candidate),identity=boundedBytes(raw);
 const p=await prepareReviewIdentity(identity,manifest);
 if(manifest.length>1048576)fail();
 const dir=realpathSync(root);
 if(!lstatSync(join(dir,'.git')).isDirectory())fail();
 const stamp=configStamp(dir),git=boundedGit(dir);
 validateConfig(git);
 const line=(...a)=>git(...a).toString().trim();
 if(realpathSync(line('rev-parse','--show-toplevel'))!==dir||line('rev-parse','--show-object-format')!=='sha1'||line('rev-parse','--is-shallow-repository')!=='false')fail();
 // Reject local configuration beyond the minimal fixture allowlist.
 const cfg=git('config','--local','--no-includes','--null','--list').toString().split('\0').filter(Boolean);
 const allowed=new Set(['core.repositoryformatversion','core.filemode','core.bare','core.logallrefupdates','core.ignorecase','core.precomposeunicode','user.name','user.email','remote.origin.url','remote.origin.fetch','branch.master.remote','branch.master.merge','branch.main.remote','branch.main.merge']);
 if(cfg.some(x=>!allowed.has(x.split('\n')[0])))fail();
 for(const f of ['objects/info/alternates','info/grafts','shallow']){try{lstatSync(join(dir,'.git',f));fail()}catch(e){if(e.code!=='ENOENT')throw e}}
 const head=p.candidateCommit??p.sourceCommit;
 if(line('rev-parse','HEAD')!==head||line('cat-file','-t',p.sourceCommit)!=='commit'||line('rev-parse',p.sourceCommit+'^{tree}')!==p.sourceTree)fail();
 const localId='local-'+hash(Buffer.from(line('rev-list','--max-parents=0',p.sourceCommit).split('\n').sort().join('\n')));
 if(localId!==p.repositoryId)fail();
 if(p.candidateCommit)git('merge-base','--is-ancestor',p.sourceCommit,head);
 const tree=line('rev-parse',head+'^{tree}');
 for(const id of new Set([p.sourceCommit,head,p.prHead,mergeSha].filter(Boolean)))verifyObject(git,'commit',id);
 for(const id of new Set([p.sourceTree,tree])){verifyObject(git,'tree',id);for(const entry of git('ls-tree','-rtz',id).toString('utf8').split('\0').filter(Boolean)){const m=/^040000 tree ([a-f0-9]{40})\t/.exec(entry);if(m)verifyObject(git,'tree',m[1]);}}
 if(mergeSha!==null){if(!p.candidateCommit||!sha(mergeSha)||line('cat-file','-t',mergeSha)!=='commit'||line('show','-s','--format=%P',mergeSha)!==p.sourceCommit+' '+p.prHead||line('rev-parse',mergeSha+'^{tree}')!==tree)fail();}
 const entries=git('ls-tree','-rz',tree).toString('utf8').split('\0').filter(Boolean);
 if(!entries.length||entries.length>1000)fail();
 const seen=new Set(),files=[];let total=0;
 for(const entry of entries){const m=/^(100644|100755) blob ([a-f0-9]{40})\t(.+)$/.exec(entry);if(!m||!safe(m[3])||seen.has(m[3].toLowerCase()))fail();seen.add(m[3].toLowerCase());const size=Number(line('cat-file','-s',m[2]));if(!Number.isSafeInteger(size)||size<0||(total+=size)>5*1024*1024)fail();const blob=git('cat-file','blob',m[2]);if(blob.length!==size||createHash('sha1').update('blob '+size+'\0').update(blob).digest('hex')!==m[2])fail();files.push({path:m[3],mode:m[1],digest:hash(blob)});}
 pathInventory(files.map(x=>x.path));
 files.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
 if(!wire({version:2,files}).equals(manifest))fail();
 if(configStamp(dir)!==stamp||line('rev-parse','HEAD')!==head||line('rev-parse',head+'^{tree}')!==tree)fail();
 return {version:2,localSnapshotVerified:true,workingTreeVerified:false,localRepositoryId:localId,sourceCommit:p.sourceCommit,candidateCommit:p.candidateCommit,prHead:p.prHead,mergeSha,tree,localBindingDigest:hash(wire(['cnc-v7/git-snapshot/v2',p.digest,tree,mergeSha])),providerIdentity:'unavailable',checkoutVerified:false,providerVerified:false,authenticatedApproval:false,publicationAuthorized:false,published:false};
}
