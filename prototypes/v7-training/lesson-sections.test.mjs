import {test} from 'node:test';import assert from 'node:assert/strict';import {lessonSections,resolveSection} from './lesson-sections.mjs';
test('six canonical sections in agreed order',()=>assert.deepEqual(lessonSections.map(s=>s.id),['theory','visual-lab','exercises','assessment','revision','references']));
test('unique bilingual section titles',()=>{for(const lang of ['en','ro'])assert.equal(new Set(lessonSections.map(s=>s[lang])).size,6)});
test('all canonical anchors resolve',()=>{for(const s of lessonSections)assert.equal(resolveSection('#'+s.id),s)});
test('unknown or empty anchors do not select content',()=>{for(const h of ['','#unknown','#Theory','#constructor'])assert.equal(resolveSection(h),null)});

import {resolveReadingMode,readingModes} from './lesson-sections.mjs';
test('reading modes are allowlisted with compact fallback',()=>{for(const mode of readingModes)assert.equal(resolveReadingMode(mode),mode);assert.equal(resolveReadingMode('unknown'),'compact');assert.equal(resolveReadingMode(null),'compact');});
