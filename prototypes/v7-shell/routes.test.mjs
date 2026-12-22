import {test} from 'node:test';import assert from 'node:assert/strict';import {routes,resolve,prototypeHref} from './routes.mjs';
test('four unique primary routes',()=>{assert.equal(routes.length,4);assert.equal(new Set(routes.map(r=>r.id)).size,4);for(const r of routes)assert.equal(resolve(r.path),r.id)});
test('all twelve legacy landing pages classified',()=>{for(const p of ['index','dashboard','training','roadmap','journal','fundamentals','programming','projects','exercises','glossary','certificates','skills'])assert.ok(resolve(p+'.html'))});
test('unknown route rejected',()=>assert.equal(resolve('unknown.html'),null));
test('language and view encoded from allowlist',()=>{assert.equal(prototypeHref('library','ro'),'?view=library&lang=ro');assert.throws(()=>prototypeHref('bad'));assert.throws(()=>prototypeHref('home','bad'))});
