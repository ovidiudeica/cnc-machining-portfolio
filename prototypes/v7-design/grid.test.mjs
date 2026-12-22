import {test} from 'node:test';import assert from 'node:assert/strict';import {columns} from './grid.mjs';
test('all counts and viewport widths produce complete rows',()=>{for(let n=1;n<=192;n++)for(const w of [288,358,704,1360]){const c=columns(n,w);assert.equal(n%c,0);assert.ok(c<=4);if(c>1)assert.ok((w-(c-1)*16)/c>=220);}});
test('12 cards adapt to available width',()=>assert.deepEqual([288,704,900,1360].map(w=>columns(12,w)),[1,3,3,4]));
test('prime count never creates filler',()=>assert.equal(columns(7,1360),1));
test('empty grid safe',()=>assert.equal(columns(0,0),1));
test('invalid parameters rejected',()=>{for(const n of [-1,1.5,NaN])assert.throws(()=>columns(n,500));});
test('five columns opt in',()=>assert.equal(columns(10,1360,{max:5}),5));
