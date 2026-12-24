import {boundedBytes,boundedGit,verifyObject,pathInventory,configStamp,validateConfig} from './git-evidence-boundary.mjs';
// Node-only synthetic local Git verification; no provider or authorization.
import {createHash} from 'node:crypto';
import {lstatSync,readdirSync,realpathSync,openSync,closeSync,fstatSync,constants,readSync} from 'node:fs';
import {join} from 'node:path';
import {prepareReviewIdentity} from '../assets/publication/review-identity.mjs';
const fail=()=>{throw Error('Local Git evidence rejected')};
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const hash=b=>createHash('sha256').update(b).digest('hex');
const wire=x=>Buffer.from(JSON.stringify(x));
const safe=p=>typeof p==='string'&&p.length<=240&&p.split('/').every(s=>/^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(s)&&!s.endsWith('.')&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(s));
export async function verifyLocalReview(root,raw,candidate,manifestRaw,mergeSha){
 raw=boundedBytes(raw);candidate=boundedBytes(candidate);manifestRaw=boundedBytes(manifestRaw);
 const p=await prepareReviewIdentity(raw,candidate);
 const dir=realpathSync(root);
 if(!lstatSync(join(dir,'.git')).isDirectory())fail();
 for(const name of ['objects/info/alternates','info/grafts','shallow']){try{lstatSync(join(dir,'.git',name));fail();}catch(e){if(e.code!=='ENOENT')throw e;}}
 const stamp=configStamp(dir),git=boundedGit(dir);
 validateConfig(git);
 const line=(...a)=>git(...a).toString().trim();
 if(realpathSync(line('rev-parse','--show-toplevel'))!==dir||line('rev-parse','--show-object-format')!=='sha1'||line('rev-parse','--is-shallow-repository')!=='false')fail();
 if(line('rev-parse','HEAD')!==(p.candidateCommit??p.sourceCommit)||line('cat-file','-t',p.sourceCommit)!=='commit'||line('rev-parse',p.sourceCommit+'^{tree}')!==p.sourceTree)fail();
 for(const id of new Set([p.sourceCommit,p.candidateCommit,p.prHead,mergeSha].filter(Boolean)))verifyObject(git,'commit',id);
 for(const id of new Set([p.sourceTree,line('rev-parse','HEAD^{tree}')])){verifyObject(git,'tree',id);for(const entry of git('ls-tree','-rtz',id).toString('utf8').split('\0').filter(Boolean)){const m=/^040000 tree ([a-f0-9]{40})\t/.exec(entry);if(m)verifyObject(git,'tree',m[1]);}}
 // Local fixture identity is derived from root commits, not a provider repository ID.
 const roots=line('rev-list','--max-parents=0',p.sourceCommit).split('\n').sort();
 const localId='local-'+hash(Buffer.from(roots.join('\n')));
 if(p.repositoryId!==localId)fail();
 if(p.candidateCommit){if(line('cat-file','-t',p.candidateCommit)!=='commit')fail();git('merge-base','--is-ancestor',p.sourceCommit,p.candidateCommit);}
 if(mergeSha!==null){if(!p.candidateCommit||!sha(mergeSha)||line('cat-file','-t',mergeSha)!=='commit')fail();const parents=line('show','-s','--format=%P',mergeSha).split(' ');if(parents.length!==2||parents[0]!==p.sourceCommit||parents[1]!==p.prHead)fail();}
 if(!(manifestRaw instanceof Uint8Array)||manifestRaw.length>1048576||!Buffer.from(manifestRaw).equals(Buffer.from(candidate)))fail();
 const m=JSON.parse(Buffer.from(manifestRaw).toString('utf8'));
 if(!m||m.version!==1||!Array.isArray(m.files)||m.files.length<1||m.files.length>1000||!wire(m).equals(Buffer.from(manifestRaw)))fail();
 const actual=[];let total=0;
 const same=(a,b)=>['dev','ino','mode','size','mtimeNs','ctimeNs'].every(k=>a[k]===b[k]);
 function stableRead(f){const before=lstatSync(f,{bigint:true});if(!before.isFile()||before.size>5242880n)fail();const fd=openSync(f,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);try{const opened=fstatSync(fd,{bigint:true});if(!same(before,opened))fail();const bytes=Buffer.alloc(Number(opened.size)+1);let n=0;while(n<bytes.length){const got=readSync(fd,bytes,n,bytes.length-n,null);if(!got)break;n+=got;}if(BigInt(n)!==opened.size||!same(opened,fstatSync(fd,{bigint:true}))||!same(opened,lstatSync(f,{bigint:true})))fail();return bytes.subarray(0,n);}finally{closeSync(fd);}}
 function walk(d,prefix=''){for(const name of readdirSync(d).sort()){if(!prefix&&name==='.git')continue;const path=prefix+name;if(!safe(path))fail();const f=join(d,name),s=lstatSync(f);if(s.isSymbolicLink())fail();if(s.isDirectory())walk(f,path+'/');else if(s.isFile()){total+=s.size;if(total>5*1024*1024||actual.length>=1000)fail();actual.push({path,digest:hash(stableRead(f))});}else fail();}}
 walk(dir);pathInventory(actual.map(x=>x.path));actual.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
 if(!wire({version:1,files:actual}).equals(Buffer.from(manifestRaw)))fail();
 if(line('status','--porcelain=v1','--untracked-files=all','--ignored')!=='')fail();
 // Bind exact committed blob bytes as well as working tree bytes.
 const tree=git('ls-tree','-rz','HEAD').toString('utf8').split('\0').filter(Boolean);
 if(tree.length!==actual.length)fail();
 for(const entry of tree){const match=/^100(?:644|755) blob ([a-f0-9]{40})\t(.+)$/.exec(entry);if(!match||!safe(match[2])||actual.find(x=>x.path===match[2])?.digest!==hash(verifyObject(git,'blob',match[1])))fail();}
 if(mergeSha!==null&&line('rev-parse',mergeSha+'^{tree}')!==line('rev-parse',p.candidateCommit+'^{tree}'))fail();
 for(const entry of actual){if(hash(stableRead(join(dir,entry.path)))!==entry.digest)fail();}
 if(line('status','--porcelain=v1','--untracked-files=all','--ignored')!=='')fail();
 if(configStamp(dir)!==stamp||line('rev-parse','HEAD')!==(p.candidateCommit??p.sourceCommit))fail();
 return {localGitVerified:true,localManifestVerified:true,localRepositoryId:localId,sourceCommit:p.sourceCommit,candidateCommit:p.candidateCommit,prHead:p.prHead,mergeSha,localBindingDigest:hash(wire(['cnc-v7/local-git/v1',p.digest,mergeSha])),providerIdentity:'unavailable',checkoutVerified:false,providerVerified:false,authenticatedApproval:false,publicationAuthorized:false,published:false};
}
