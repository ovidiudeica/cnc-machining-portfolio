import test from 'node:test';
import assert from 'node:assert/strict';
import {aboutCards,aboutSections,aboutSectionFor,aboutDestination,aboutHref} from '../../candidate-v7/assets/about-registry.mjs';
import {columns} from '../../candidate-v7/assets/v7-design/grid.mjs';
test('AM-01 six unique primary sections with exact approved titles',()=>{
 assert.deepEqual(aboutSections.map(s=>s.en),['Learning Progress & Roadmap','Assessments & Exercises','Revision & Retention','Skills Matrix','Courses & Certificates','CNC Portfolio']);
 assert.equal(new Set(aboutSections.map(s=>s.id)).size,6);
 assert.ok(aboutSections.every(s=>s.ro&&s.id===s.views[0]&&Object.isFrozen(s.views)));
});
test('AM-02 all eleven non-journal legacy IDs map once, all twelve retained',()=>{
 const ids=aboutSections.flatMap(s=>s.views);
 assert.equal(ids.length,11);assert.equal(new Set(ids).size,11);
 assert.equal(aboutCards.length,12);
 for(const c of aboutCards){assert.equal(aboutDestination(c.id),c);assert.equal(new URLSearchParams(aboutHref(c.id,'ro')).get('record'),c.id);assert.equal(ids.includes(c.id),c.id!=='journal');}
});
test('AM-03 legacy and invalid section resolution',()=>{
 for(const s of aboutSections)for(const id of s.views)assert.equal(aboutSectionFor(id),s);
 for(const id of ['journal','unknown','constructor',null,undefined])assert.equal(aboutSectionFor(id),null);
});
test('AM-04 grid uses complete rows and 1/2/3 columns',()=>{
 for(let w=0;w<=1500;w+=5){const c=columns(6,w,{min:220,gap:16,max:3});assert.ok([1,2,3].includes(c));assert.equal(6%c,0);}
 assert.deepEqual([288,358,722,1376].map(w=>columns(6,w,{min:220,gap:16,max:3})),[1,1,3,3]);
});
