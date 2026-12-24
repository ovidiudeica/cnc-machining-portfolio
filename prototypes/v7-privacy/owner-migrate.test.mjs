import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,readdir,rm,stat,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {migrateOwner} from './owner-migrate.mjs';
import {recover} from './migration-vault.mjs';
import {restoreBrowserBackup} from './browser-backup.mjs';
import {openPrivateBundle} from '../../candidate-v7/assets/private/private-records.mjs';
const password='synthetic-only-passphrase';
const source={journal:[{body:'PRIVATE-SYNTHETIC'}]};
const raw=JSON.stringify({format:'cnc-study-backup',schema:1,createdAt:'2026-01-01T00:00:00Z',records:[['intro:notes','PRIVATE-SYNTHETIC']]},null,2);
async function fixture(t){
 const dir=await mkdtemp(join(tmpdir(),'cnc-owner-test-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const repositoryFile=join(dir,'repo.json'),browserFile=join(dir,'browser.json'),outputParent=join(dir,'output');
 await writeFile(repositoryFile,JSON.stringify(source));await writeFile(browserFile,raw);await mkdir(outputParent);
 return {repositoryFile,browserFile,outputParent,password,curriculumRevision:'synthetic'};
}
test('persisted encrypted outputs recover independently and originals remain unchanged',async t=>{
 const a=await fixture(t),r=await migrateOwner(a);
 const files=await readdir(r.directory);assert.deepEqual(files.sort(),['backup-set.json','browser.v2.json','learning.v5.json','repository.v2.json','validation.json']);
 const read=n=>readFile(join(r.directory,n),'utf8');
 assert.deepEqual(await recover(await read('repository.v2.json'),password),source);
 assert.equal(await restoreBrowserBackup(await read('browser.v2.json'),password),raw);
 assert.equal((await openPrivateBundle(await read('learning.v5.json'),password)).records.attempts.length,0);
 assert.deepEqual(JSON.parse(await read('validation.json')),r.report);assert.equal(r.report.migrationComplete,false);
 for(const n of files){assert.ok(!(await read(n)).includes('PRIVATE-SYNTHETIC'));if(process.platform!=='win32')assert.equal((await stat(join(r.directory,n))).mode&0o777,0o600);}
 assert.equal(await readFile(a.repositoryFile,'utf8'),JSON.stringify(source));assert.equal(await readFile(a.browserFile,'utf8'),raw);
 await assert.rejects(recover(await read('repository.v2.json'),'incorrect-synthetic-password'));
 const second=await migrateOwner(a);assert.notEqual(second.directory,r.directory);assert.equal((await readdir(a.outputParent)).length,2);
});
test('malformed browser input fails without output',async t=>{const a=await fixture(t);await writeFile(a.browserFile,'{}');await assert.rejects(migrateOwner(a));assert.deepEqual(await readdir(a.outputParent),[]);});
test('oversized source fails without output',async t=>{const a=await fixture(t);await writeFile(a.repositoryFile,Buffer.alloc(5*1024*1024+1));await assert.rejects(migrateOwner(a));assert.deepEqual(await readdir(a.outputParent),[]);});
test('invalid password and revision fail before output',async t=>{const a=await fixture(t);await assert.rejects(migrateOwner({...a,password:'short'}));await assert.rejects(migrateOwner({...a,curriculumRevision:'invalid revision'}));assert.deepEqual(await readdir(a.outputParent),[]);});
test('repository output and missing or non-directory output rejected',async t=>{const a=await fixture(t);await assert.rejects(migrateOwner({...a,outputParent:fileURLToPath(new URL('../../',import.meta.url))}));await assert.rejects(migrateOwner({...a,outputParent:join(a.outputParent,'missing')}));await assert.rejects(migrateOwner({...a,outputParent:a.repositoryFile}));assert.deepEqual(await readdir(a.outputParent),[]);});
test('noninteractive CLI fails closed without password or output',async t=>{const a=await fixture(t);const r=spawnSync(process.execPath,[fileURLToPath(new URL('./owner-migrate.mjs',import.meta.url)),a.repositoryFile,a.browserFile,a.outputParent,a.curriculumRevision],{input:password+'\n',encoding:'utf8',timeout:10000});assert.equal(r.status,1);assert.ok(!r.stdout.includes(password)&&!r.stderr.includes(password));assert.deepEqual(await readdir(a.outputParent),[]);});

import {verifyOwnerBackup} from './owner-recover.mjs';
import {rename} from 'node:fs/promises';
test('independent verifier rejects wrong password, changed originals and incomplete directory',async t=>{
 const a=await fixture(t),r=await migrateOwner(a),args={...a,directory:r.directory};
 assert.equal((await verifyOwnerBackup(args)).repositoryRecovery,true);
 await assert.rejects(verifyOwnerBackup({...args,password:'wrong-synthetic-password'}));
 await writeFile(a.browserFile,raw+' ');
 await assert.rejects(verifyOwnerBackup(args));
 await writeFile(a.browserFile,raw);
 const incomplete=r.directory+'.incomplete';await rename(r.directory,incomplete);
 await assert.rejects(verifyOwnerBackup({...args,directory:incomplete}));
});

import {restoreOwner} from './owner-restore.mjs';
test('standalone restoration works after original sources are removed',async t=>{
 const a=await fixture(t),r=await migrateOwner(a);
 await rm(a.repositoryFile);await rm(a.browserFile);
 const args={directory:r.directory,outputParent:a.outputParent,password};
 const out=await restoreOwner(args);
 assert.deepEqual(JSON.parse(await readFile(join(out,'repository.json'),'utf8')),source);
 assert.equal(await readFile(join(out,'browser.json'),'utf8'),raw);
 assert.equal(await readFile(join(out,'learning.v5.json'),'utf8'),await readFile(join(r.directory,'learning.v5.json'),'utf8'));
 const second=await restoreOwner(args);assert.notEqual(second,out);
 if(process.platform!=='win32')assert.equal((await stat(join(out,'repository.json'))).mode&0o777,0o600);
});
test('standalone restoration rejects wrong password and corrupted envelope before output',async t=>{
 const a=await fixture(t),r=await migrateOwner(a),args={directory:r.directory,outputParent:a.outputParent,password};
 await assert.rejects(restoreOwner({...args,password:'incorrect-synthetic-password'}));
 await writeFile(join(r.directory,'browser.v2.json'),'{}');
 await assert.rejects(restoreOwner(args));
 assert.deepEqual(await readdir(a.outputParent),[r.directory.split(/[\\/]/).pop()]);
});

test('mixed authenticated backup sets are rejected by both readers',async t=>{
 const a=await fixture(t),first=await migrateOwner(a),second=await migrateOwner(a);
 await writeFile(join(first.directory,'browser.v2.json'),await readFile(join(second.directory,'browser.v2.json')));
 await assert.rejects(verifyOwnerBackup({...a,directory:first.directory}),/Backup set mismatch/);
 await assert.rejects(restoreOwner({...a,directory:first.directory}),/Backup set mismatch/);
 assert.equal((await readdir(a.outputParent)).length,2);
});
test('injected failure after first persisted write leaves only incomplete backup and preserves originals',async t=>{
 const a=await fixture(t);
 await assert.rejects(migrateOwner(a,{afterWrite:async()=>{throw Error('Injected interruption');}}),/Injected interruption/);
 const dirs=await readdir(a.outputParent);assert.equal(dirs.length,1);assert.ok(dirs[0].endsWith('.incomplete'));
 const directory=join(a.outputParent,dirs[0]);assert.deepEqual(await readdir(directory),['repository.v2.json']);
 assert.equal(await readFile(a.repositoryFile,'utf8'),JSON.stringify(source));assert.equal(await readFile(a.browserFile,'utf8'),raw);
 await assert.rejects(restoreOwner({...a,directory}),/Incomplete backup/);
});

test('restoration interruption retains incomplete output and authenticated backup',async t=>{
 const a=await fixture(t),r=await migrateOwner(a);
 await assert.rejects(restoreOwner({...a,directory:r.directory},{afterWrite:async()=>{throw Error('Injected restore failure');}}),/Injected restore failure/);
 const dirs=await readdir(a.outputParent);assert.equal(dirs.length,2);
 const partial=dirs.find(n=>n.endsWith('.incomplete'));assert.ok(partial);
 assert.deepEqual(await readdir(join(a.outputParent,partial)),['repository.json']);
 assert.equal((await verifyOwnerBackup({...a,directory:r.directory})).repositoryRecovery,true);
});
test('Unicode passphrase and near-limit source recover or reject safely',async t=>{
 const a=await fixture(t);a.password='Sintetic-ăîșț-🔐-日本語';
 await writeFile(a.repositoryFile,JSON.stringify({journal:[{body:'x'.repeat(4*1024*1024)}]}));
 const r=await migrateOwner(a);assert.equal((await verifyOwnerBackup({...a,directory:r.directory})).repositoryRecovery,true);
 await writeFile(a.repositoryFile,JSON.stringify({journal:[{body:'x'.repeat(5*1024*1024-40)}]}));
 await assert.rejects(migrateOwner(a),/Size limit/);
 assert.equal((await readdir(a.outputParent)).length,1);
});

import {assessDestination,inspectRecord} from '../../candidate-v7/assets/data/classification.mjs';
test('IGQ-10 journal and notes exact recovery and compartment isolation',async t=>{
 const a=await fixture(t),journal='SYNTHETIC-JOURNAL-ONLY-IGQ10',notes='SYNTHETIC-NOTES-ONLY-IGQ10';
 const j={journal:[{body:journal}]},n=JSON.stringify({...JSON.parse(raw),records:[['intro:notes',notes]]},null,2);
 await writeFile(a.repositoryFile,JSON.stringify(j));await writeFile(a.browserFile,n);
 const r=await migrateOwner(a),read=name=>readFile(join(r.directory,name),'utf8');
 const recovered=await recover(await read('repository.v2.json'),password),browser=await restoreBrowserBackup(await read('browser.v2.json'),password);
 assert.deepEqual(recovered,j);assert.equal(browser,n);
 assert.ok(!JSON.stringify(recovered).includes(notes));assert.ok(!browser.includes(journal));
 const learning=JSON.stringify(await openPrivateBundle(await read('learning.v5.json'),password));
 for(const marker of [journal,notes]){assert.ok(!learning.includes(marker));for(const name of await readdir(r.directory))assert.ok(!(await read(name)).includes(marker));}
 assert.equal(await readFile(a.repositoryFile,'utf8'),JSON.stringify(j));assert.equal(await readFile(a.browserFile,'utf8'),n);
});
test('IGQ-11 journal and confidential notes destination denial',()=>{
 for(const destination of ['website','search-index','linkedin','browser']){const r=assessDestination('technical-journal',destination);assert.equal(r.allowed,false);assert.equal(r.publicationAuthorized,false);}
 for(const destination of ['repository','website','search-index','linkedin','browser']){const r=assessDestination('confidential-notes',destination);assert.equal(r.allowed,false);assert.equal(r.publicationAuthorized,false);}
 const r=inspectRecord('technical-journal','repository',{id:'synthetic',summary:{en:'Synthetic',ro:'Sintetic'},body:'SYNTHETIC-PRIVATE'});
 assert.equal(r.eligibleForReview,false);assert.equal(r.publicationAuthorized,false);
});
