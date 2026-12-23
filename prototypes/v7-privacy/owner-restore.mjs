import {readSet} from './backup-set.mjs';
import {open,mkdir,realpath,rename} from 'node:fs/promises';
import {resolve,join,basename,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readBounded,secret} from './owner-migrate.mjs';
import {recover} from './migration-vault.mjs';
import {restoreBrowserBackup} from './browser-backup.mjs';
import {openPrivateBundle} from '../../candidate-v7/assets/private/private-records.mjs';
export async function restoreOwner({directory,outputParent,password},{afterWrite=async()=>{}}={}){
 if(basename(resolve(directory)).endsWith('.incomplete'))throw Error('Incomplete backup');
 const parent=await realpath(outputParent),root=await realpath(fileURLToPath(new URL('../../',import.meta.url)));
 const rel=relative(root,parent);if(!rel||(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('../')&&!rel.startsWith('..\\')))throw Error('Output inside checkout');
 const files=await readSet(n=>readBounded(join(directory,n),11*1024*1024),password);
 const read=async n=>files[n];
 const repository=JSON.stringify(await recover(await read('repository.v2.json'),password),null,2);
 const browser=await restoreBrowserBackup(await read('browser.v2.json'),password);
 const learning=await read('learning.v5.json');await openPrivateBundle(learning,password);
 const final=join(parent,'cnc-restored-'+crypto.randomUUID()),temp=final+'.incomplete';
 await mkdir(temp,{mode:0o700});
 for(const [name,data] of [['repository.json',repository],['browser.json',browser],['learning.v5.json',learning]]){
 const f=await open(join(temp,name),'wx',0o600);try{await f.writeFile(data,'utf8');await f.sync();}finally{await f.close();}
 if(await readBounded(join(temp,name),16*1024*1024)!==data)throw Error('Write verification failed');
 await afterWrite(name);
 }
 await rename(temp,final);return final;
}
async function cli(){
 const a=process.argv.slice(2);if(a.length!==2)throw Error('Usage');
 console.log('WARNING: restoration creates plaintext personal data. Use a private, non-synced, encrypted local drive.');
 const password=await secret('Local passphrase (hidden): ');
 await restoreOwner({directory:a[0],outputParent:a[1],password});
 console.log('Restoration completed in a new private output directory.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))cli().catch(()=>{console.error('Restoration failed. Preserve encrypted backups. Any .incomplete directory may contain plaintext.');process.exitCode=1;});
