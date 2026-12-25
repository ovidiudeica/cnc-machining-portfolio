import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {distributionPaths,rehearseDistribution,inventory} from './distribution-rehearsal.mjs';
test('UPM48 physical distribution excludes synthetic modules and QA tools',async()=>{
 const {root,publicationAuthorized}=await rehearseDistribution();
 try{
  const paths=await inventory(root);assert.deepEqual(paths,[...distributionPaths].sort());assert.equal(publicationAuthorized,false);
  assert.ok(paths.includes('index.html'));assert.ok(paths.includes('assets/about.mjs'));
  assert.ok(paths.every(p=>!/(^|\/)synthetic-|\.test\.mjs$|\.spec\.mjs$|^tools\//.test(p)));
  for(const p of paths){const bytes=await readFile(join(root,p));assert.deepEqual(bytes,await readFile(join(fileURLToPath(new URL('../',import.meta.url)),p)));}
 }finally{await rm(root,{recursive:true,force:true});}
});
