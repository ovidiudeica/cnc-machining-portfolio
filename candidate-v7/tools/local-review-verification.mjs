// Node-only synthetic local Git verification; no provider or authorization.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,lstatSync,readdirSync,realpathSync} from 'node:fs';
import {join} from 'node:path';
import {prepareReviewIdentity} from '../assets/publication/review-identity.mjs';
const fail=()=>{throw Error('Local Git evidence rejected')};
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const hash=b=>createHash('sha256').update(b).digest('hex');
const wire=x=>Buffer.from(JSON.stringify(x));
const safe=p=>typeof p==='string'&&p.length<=240&&p.split('/').every(s=>/^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(s)&&s!=='.git');
export async function verifyLocalReview(root,raw,candidate,manifestRaw,mergeSha){
 const p=await prepareReviewIdentity(raw,candidate);
 const dir=realpathSync(root);
 const env={PATH:process.env.PATH,HOME:dir,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_OPTIONAL_LOCKS:'0',GIT_TERMINAL_PROMPT:'0',GIT_CONFIG_COUNT:'0'};
 const git=(...args)=>execFileSync('git',['-C',dir,'-c','core.fsmonitor=false','-c','core.hooksPath=/dev/null',...args],{env,timeout:10000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});
 const line=(...a)=>git(...a).toString().trim();
 if(realpathSync(line('rev-parse','--show-toplevel'))!==dir||line('rev-parse','--show-object-format')!=='sha1')fail();
 if(line('rev-parse','HEAD')!==(p.candidateCommit??p.sourceCommit)||line('cat-file','-t',p.sourceCommit)!=='commit'||line('rev-parse',p.sourceCommit+'^{tree}')!==p.sourceTree)fail();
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
 function walk(d,prefix=''){for(const name of readdirSync(d).sort()){if(!prefix&&name==='.git')continue;const path=prefix+name;if(!safe(path))fail();const f=join(d,name),s=lstatSync(f);if(s.isSymbolicLink())fail();if(s.isDirectory())walk(f,path+'/');else if(s.isFile()){total+=s.size;if(total>5*1024*1024||actual.length>=1000)fail();actual.push({path,digest:hash(readFileSync(f))});}else fail();}}
 walk(dir);actual.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
 if(!wire({version:1,files:actual}).equals(Buffer.from(manifestRaw)))fail();
 if(line('status','--porcelain=v1','--untracked-files=all','--ignored')!=='')fail();
 // Bind exact committed blob bytes as well as working tree bytes.
 const tree=git('ls-tree','-rz','HEAD').toString('utf8').split('\0').filter(Boolean);
 if(tree.length!==actual.length)fail();
 for(const entry of tree){const match=/^100(?:644|755) blob ([a-f0-9]{40})\t(.+)$/.exec(entry);if(!match||!safe(match[2])||actual.find(x=>x.path===match[2])?.digest!==hash(git('cat-file','blob',match[1])))fail();}
 if(mergeSha!==null&&line('rev-parse',mergeSha+'^{tree}')!==line('rev-parse',p.candidateCommit+'^{tree}'))fail();
 if(line('rev-parse','HEAD')!==(p.candidateCommit??p.sourceCommit))fail();
 return {localGitVerified:true,localManifestVerified:true,localRepositoryId:localId,sourceCommit:p.sourceCommit,candidateCommit:p.candidateCommit,prHead:p.prHead,mergeSha,localBindingDigest:hash(wire(['cnc-v7/local-git/v1',p.digest,mergeSha])),providerIdentity:'unavailable',checkoutVerified:false,providerVerified:false,authenticatedApproval:false,publicationAuthorized:false,published:false};
}
