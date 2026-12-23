import {sealSet,readSet} from './backup-set.mjs';
import {open,mkdir,realpath,stat,rename} from 'node:fs/promises';
import {resolve,join,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {StringDecoder} from 'node:string_decoder';
import {isDeepStrictEqual} from 'node:util';
import {backup,recover} from './migration-vault.mjs';
import {archiveBrowserBackup,restoreBrowserBackup} from './browser-backup.mjs';
import {prepareCompatibility,verifyCompatibility} from './archive-bridge.mjs';
const MAX=5*1024*1024;
export async function readBounded(path,limit=MAX){
 const f=await open(path,'r');try{const s=await f.stat();if(!s.isFile()||s.size>limit)throw Error('Input size/type');const b=Buffer.alloc(limit+1);let n=0;while(n<b.length){const x=await f.read(b,n,b.length-n,null);if(!x.bytesRead)break;n+=x.bytesRead;}if(n>limit)throw Error('Input size');return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(b.subarray(0,n));}finally{await f.close();}
}
async function exclusive(path,data){const f=await open(path,'wx',0o600);try{await f.writeFile(data,'utf8');await f.sync();}finally{await f.close();}}
const repoRoot=resolve(fileURLToPath(new URL('../../',import.meta.url)));
function inside(parent,child){const r=relative(parent,child);return r===''||(!r.startsWith('..'+(process.platform==='win32'?'\\':'/'))&&r!=='..'&&!isAbsolute(r));}
export async function migrateOwner({repositoryFile,browserFile,outputParent,password,curriculumRevision}, {afterWrite=async()=>{}}={}){
 const parent=await realpath(outputParent);if(inside(await realpath(repoRoot),parent))throw Error('Output must be outside repository');
 if(!(await stat(parent)).isDirectory())throw Error('Output parent');
 const source=JSON.parse(await readBounded(repositoryFile)),raw=await readBounded(browserFile);
 const repo=await backup(source,password),browser=await archiveBrowserBackup(raw,password);
 if(!isDeepStrictEqual(await recover(repo.encrypted,password),source)||await restoreBrowserBackup(browser,password)!==raw)throw Error('Recovery mismatch');
 const pair=await prepareCompatibility(repo.encrypted,password,password,curriculumRevision);
 const checked=await verifyCompatibility(pair,password,password);
 if(!isDeepStrictEqual(checked.legacy,source)||checked.operational.records.attempts.length!==0)throw Error('Compatibility mismatch');
 const finalDir=join(parent,'cnc-owner-backup-'+crypto.randomUUID());const dir=finalDir+'.incomplete';await mkdir(dir,{mode:0o700});
 await exclusive(join(dir,'repository.v2.json'),repo.encrypted);await afterWrite('repository');
 await exclusive(join(dir,'browser.v2.json'),browser);
 await exclusive(join(dir,'learning.v5.json'),pair.operational);
 await exclusive(join(dir,'backup-set.json'),sealSet({'repository.v2.json':repo.encrypted,'browser.v2.json':browser,'learning.v5.json':pair.operational},password));
 // Verify persisted bytes, not merely in-memory envelopes.
 const readEncrypted=async name=>{const f=await open(join(dir,name),'r');try{return await f.readFile('utf8');}finally{await f.close();}};
 await readSet(readEncrypted,password);
 const persisted=await verifyCompatibility({...pair,archive:await readEncrypted('repository.v2.json'),operational:await readEncrypted('learning.v5.json')},password,password);
 if(!isDeepStrictEqual(persisted.legacy,source)||!isDeepStrictEqual(persisted.operational,checked.operational)||await restoreBrowserBackup(await readEncrypted('browser.v2.json'),password)!==raw)throw Error('Persisted recovery mismatch');
 const report={version:1,repositoryRecovery:true,browserRecovery:true,operationalRecovery:true,legacyVerification:'unverified',migrationComplete:false,publicReviewRequired:true};
 await exclusive(join(dir,'validation.json'),JSON.stringify(report,null,2));
 await rename(dir,finalDir);
 return {directory:finalDir,report};
}
export async function secret(prompt){
 if(!process.stdin.isTTY||!process.stdout.isTTY||typeof process.stdin.setRawMode!=='function')throw Error('Interactive terminal required');
 process.stdout.write(prompt);const input=process.stdin;const wasRaw=input.isRaw;input.setRawMode(true);input.resume();
 try{return await new Promise((ok,no)=>{let value='';const decoder=new StringDecoder('utf8');const onData=b=>{for(const c of decoder.write(b)){if(c==='\u0003'||c==='\u0004'){input.off('data',onData);no(Error('Cancelled'));return;}if(c==='\r'||c==='\n'){input.off('data',onData);ok(value);return;}if(c==='\u007f'||c==='\b')value=Array.from(value).slice(0,-1).join('');else if(c>=' '){if(value.length+c.length>1024){input.off('data',onData);no(Error('Passphrase too long'));return;}value+=c;}}};input.on('data',onData);});}finally{input.setRawMode(wasRaw);input.pause();process.stdout.write('\n');}
}
async function cli(){
 const args=process.argv.slice(2);if(args.length!==4)throw Error('Usage');
 const password=await secret('Local passphrase (hidden): '),confirm=await secret('Confirm passphrase: ');
 if(password!==confirm)throw Error('Mismatch');
 await migrateOwner({repositoryFile:args[0],browserFile:args[1],outputParent:args[2],curriculumRevision:args[3],password});
 console.log('Verified encrypted backup created in a new directory under the selected output parent. Migration remains incomplete.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))cli().catch(()=>{console.error('Migration failed or cancelled. Preserve originals; any incomplete output is not verified. Usage: node owner-migrate.mjs REPOSITORY_JSON BROWSER_JSON OUTPUT_PARENT CURRICULUM_REVISION');process.exitCode=1;});
