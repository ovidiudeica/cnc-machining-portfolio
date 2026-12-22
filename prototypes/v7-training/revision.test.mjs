import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {safeReference,moveCard} from './revision.mjs';
const data=JSON.parse(readFileSync(new URL('./revision.json',import.meta.url)));
test('source parity',()=>{const source=JSON.parse(readFileSync(new URL('../../docs/data/portfolio.json',import.meta.url)));const bi=x=>({en:x.en,ro:x.ro});assert.deepEqual(data,Object.fromEntries(source.modules.flatMap(m=>m.lessons).filter(l=>l.reviewQuestions?.length||l.references?.length||l.vocabulary?.length).map(l=>[l.id,{cards:(l.reviewQuestions??[]).map(q=>({id:q.id,question:bi(q.question),answer:bi(q.answer)})),terms:(l.vocabulary??[]).map(bi),references:(l.references??[]).map(q=>({title:bi(q.title),url:q.url}))}])));});
test('unique flashcard ids',()=>{const ids=Object.values(data).flatMap(l=>l.cards.map(c=>c.id));assert.equal(new Set(ids).size,ids.length);});
test('source references use safe HTTPS',()=>{for(const l of Object.values(data))for(const r of l.references)assert.ok(safeReference(r.url));});
test('unsafe links rejected',()=>{for(const u of ['javascript:alert(1)','data:text/html,x','http://example.com','https://user:pass@example.com','/relative'])assert.equal(safeReference(u),null);});
test('flashcard boundaries',()=>{assert.equal(moveCard(0,-1,8),0);assert.equal(moveCard(7,1,8),7);assert.equal(moveCard(3,1,8),4);assert.equal(moveCard(3,-1,8),2);});
test('invalid navigation rejected',()=>{assert.throws(()=>moveCard(0,1,0));assert.throws(()=>moveCard(8,1,8));assert.throws(()=>moveCard(0,2,8));});
