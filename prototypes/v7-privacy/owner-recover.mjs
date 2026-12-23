import {readSet} from './backup-set.mjs';
import {resolve,join,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {readBounded,secret} from './owner-migrate.mjs';
import {recover} from './migration-vault.mjs';
import {restoreBrowserBackup} from './browser-backup.mjs';
import {openPrivateBundle} from '../../candidate-v7/assets/private/private-records.mjs';
export async function verifyOwnerBackup({directory,repositoryFile,browserFile,password,curriculumRevision}){
 if(basename(resolve(directory)).endsWith('.incomplete'))throw Error('Incomplete backup');
 const files=await readSet(n=>readBounded(join(directory,n),11*1024*1024),password);
 const read=async n=>files[n];
 const source=JSON.parse(await readBounded(repositoryFile)),raw=await readBounded(browserFile);
 const repo=await recover(await read('repository.v2.json'),password);
 const browser=await restoreBrowserBackup(await read('browser.v2.json'),password);
 const learning=await openPrivateBundle(await read('learning.v5.json'),password);
 if(!isDeepStrictEqual(repo,source)||browser!==raw||learning.records.curriculumRevision!==curriculumRevision||learning.records.attempts.length||learning.records.criteria.length||learning.reviews.length||learning.skills.length||learning.evidence.length)throw Error('Recovery mismatch');
 return {repositoryRecovery:true,browserRecovery:true,operationalRecovery:true,migrationComplete:false};
}
async function cli(){
 const args=process.argv.slice(2);if(args.length!==4)throw Error('Usage');
 const password=await secret('Local passphrase (hidden): ');
 await verifyOwnerBackup({directory:args[0],repositoryFile:args[1],browserFile:args[2],curriculumRevision:args[3],password});
 console.log('Independent recovery verified against original sources. No plaintext files created.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))cli().catch(()=>{console.error('Recovery verification failed or cancelled. Preserve all originals. Usage: node owner-recover.mjs BACKUP_DIRECTORY REPOSITORY_JSON BROWSER_JSON CURRICULUM_REVISION');process.exitCode=1;});
