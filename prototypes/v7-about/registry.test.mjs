import {test} from 'node:test';import assert from 'node:assert/strict';import {aboutCards,aboutHref,aboutDestination} from './registry.mjs';
test('exactly twelve unique destinations',()=>{assert.equal(aboutCards.length,12);assert.equal(new Set(aboutCards.map(c=>c.id)).size,12)});
test('bilingual title-only registry',()=>{for(const c of aboutCards){assert.deepEqual(Object.keys(c),['id','en','ro']);assert.ok(c.en&&c.ro)}});
test('all destinations resolve and preserve language',()=>{for(const c of aboutCards)for(const lang of ['en','ro']){assert.equal(aboutDestination(c.id),c);const q=new URLSearchParams(aboutHref(c.id,lang));assert.equal(q.get('record'),c.id);assert.equal(q.get('lang'),lang)}});
test('unknown destination rejected',()=>{assert.equal(aboutDestination('constructor'),null);assert.throws(()=>aboutHref('unknown'));assert.throws(()=>aboutHref('dashboard','bad'))});
