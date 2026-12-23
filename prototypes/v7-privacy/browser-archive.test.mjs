import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveBrowserExport,recoverBrowserExport} from './browser-archive.mjs';
import {backup} from './migration-vault.mjs';
const p='synthetic-browser-password',date='2026-01-01T00:00:00.000Z';
const fixture={format:'cnc-study-backup',schema:1,createdAt:date,records:[['last',{id:'l',url:'/training.html?lesson=l'}],['l:notes','synthetic'],['l:mistakes',[{id:'q',date,count:1,selected:0,resolved:false}]],['l:history',[{date,score:1,max:1}]],['l:v6:revision',[{date,confidence:4,correct:true}]],['l:quiz',null],['l:text:0','answer'],['l:review:q','answer'],['l:adaptive-synthesis','answer'],['l:v6:confidence','4'],['l:v6:links',[['a','b','c']]],['l:view',{mode:'focus',section:'overview'}],['l:scroll',42],['l:v6:attempt','answer'],['l:v6:data:0','answer']]};
test('exact original export text restored',async()=>{const raw=JSON.stringify(fixture,null,2);const e=await archiveBrowserExport(raw,p);assert.equal(await recoverBrowserExport(e,p),raw);assert.ok(!e.includes('synthetic'));await assert.rejects(recoverBrowserExport(e,'wrong-browser-password'));});
test('invalid and duplicate records rejected',async()=>{for(const records of [[['l:unknown',1]],[['l:notes','a'],['l:notes','b']],[['l:history',[{date,score:2,max:1}]]]])await assert.rejects(archiveBrowserExport(JSON.stringify({...fixture,records}),p));});
test('wrong archive kind rejected',async()=>{const e=await backup({journal:[]},p);await assert.rejects(recoverBrowserExport(e.encrypted,p));});
