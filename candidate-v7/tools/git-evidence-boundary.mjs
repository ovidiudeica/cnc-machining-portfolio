// Local trusted synthetic fixture boundary; not an authenticated provider.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {realpathSync,lstatSync,readFileSync} from 'node:fs';
import {join,isAbsolute} from 'node:path';
export function boundedBytes(x,max=1048576){if(!(x instanceof Uint8Array)||x.byteLength>max)throw Error('Input bound');return Buffer.from(x);}
export function boundedGit(dir,{deadlineMs=60000,commandMs=10000,maxCommands=10000}={}){
 const start=performance.now();let count=0;
 // PATH and operating system are trusted caller environment, not repository evidence.
 const executable=realpathSync(execFileSync('which',['git'],{encoding:'utf8',timeout:1000,maxBuffer:4096}).trim());
 if(!isAbsolute(executable)||!lstatSync(executable).isFile())throw Error('Git executable');
 const env={PATH:process.env.PATH,HOME:dir,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_COUNT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_OPTIONAL_LOCKS:'0',GIT_TERMINAL_PROMPT:'0'};
 return (...args)=>{const remaining=deadlineMs-(performance.now()-start);if(++count>maxCommands||remaining<=0)throw Error('Git budget');const result=execFileSync(executable,['-C',dir,'-c','core.fsmonitor=false','-c','core.hooksPath=/dev/null',...args],{env,timeout:Math.max(1,Math.floor(Math.min(commandMs,remaining))),killSignal:'SIGKILL',maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});if(performance.now()-start>deadlineMs)throw Error('Git budget');return result;};
}
export function verifyObject(git,type,id){if(!/^[a-f0-9]{40}$/.test(id))throw Error('Object id');const bytes=git('cat-file',type,id);if(createHash('sha1').update(type+' '+bytes.length+'\0').update(bytes).digest('hex')!==id)throw Error('Object integrity');return bytes;}
export function pathInventory(paths){const seen=new Map();for(const path of paths){let prefix='';for(const part of path.split('/')){prefix+=(prefix?'/':'')+part;const key=prefix.toLowerCase();if(seen.has(key)&&seen.get(key)!==prefix)throw Error('Path collision');seen.set(key,prefix);}}}
export function configStamp(dir){const p=join(dir,'.git','config'),s=lstatSync(p);if(!s.isFile()||s.isSymbolicLink()||s.size>65536)throw Error('Config boundary');return createHash('sha256').update(readFileSync(p)).digest('hex');}
export function validateConfig(git){const allowed=new Set(['core.repositoryformatversion','core.filemode','core.bare','core.logallrefupdates','core.ignorecase','core.precomposeunicode','user.name','user.email','remote.origin.url','remote.origin.fetch','branch.master.remote','branch.master.merge','branch.main.remote','branch.main.merge']);for(const row of git('config','--local','--no-includes','--null','--list').toString().split('\0').filter(Boolean)){const i=row.indexOf('\n'),k=row.slice(0,i),v=row.slice(i+1);if(!allowed.has(k)||v.length>4096||/[\r\n]/.test(v)||k==='core.repositoryformatversion'&&v!=='0'||k==='core.bare'&&v!=='false'||k.startsWith('core.')&&!['core.repositoryformatversion','core.bare'].includes(k)&&!['true','false'].includes(v))throw Error('Config rejected');}}
