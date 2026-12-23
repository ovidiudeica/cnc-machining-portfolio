import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveBrowserBackup,restoreBrowserBackup,validateBrowserBackup} from './browser-backup.mjs';
const pw='synthetic-browser-password';
const date='2026-01-01T00:00:00.000Z';
const b={format:'cnc-study-backup',schema:1,createdAt:date,records:[['last',{id:'l',url:'/training.html?lesson=l'}],['l:notes','synthetic'],['l:history',[{date,score:2,max:3}]],['l:mistakes',[{id:'q',date,count:1,selected:0,resolved:false}]],['l:view',{mode:'compact',section:'overview'}],['l:scroll',12],['l:v6:links',[]],['l:v6:revision',[{date,confidence:2,correct:false}]],['l:quiz',null],['l:v6:confidence','2'],['l:adaptive-synthesis','synthetic'],['l:text:0','synthetic'],['l:review:q','synthetic'],['l:v6:attempt','synthetic'],['l:v6:data:0','synthetic']]};
test('exact original text restored including all legacy record families',async()=>{const raw=JSON.stringify(b,null,2);const encrypted=await archiveBrowserBackup(raw,pw);assert.equal(await restoreBrowserBackup(encrypted,pw),raw);assert.ok(!encrypted.includes('synthetic'));await assert.rejects(restoreBrowserBackup(encrypted,'wrong-synthetic-password'));});
test('invalid duplicate unknown and malformed records rejected',()=>{for(const records of [[...b.records,b.records[0]],[['l:unknown',1]],[['l:history',[{date,score:4,max:3}]]],[['l:notes',{}]]])assert.throws(()=>validateBrowserBackup(JSON.stringify({...b,records})));});
test('wrong schema and oversized input rejected',()=>{assert.throws(()=>validateBrowserBackup(JSON.stringify({...b,schema:2})));assert.throws(()=>validateBrowserBackup(' '.repeat(5*1024*1024+1)));});
